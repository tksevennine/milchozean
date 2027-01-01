// Figuren der Ganesha-Geschichte: Parvati, Shiva, der Knabe Ganesha, die Ganas und der Elefant.
// Blick nach +z, Ursprung in der Hüfte. Arme hängen an der Schulter und lassen sich drehen.
import { schlank } from './geraet.js';
import * as THREE from 'three';
import { V, dreh, farbe, kontur, haut as flaeche } from './geo.js';
import { malfarbe, tusche } from './paint.js';
import { Sammler, lage, kugel, ring, rohr, WIND } from './form.js';
import { kopfnetz, gesicht, hand, handlage, arm, rumpf, perlen, kette, haare, ohrschmuck } from './menschen.js';

const GOLD = '#c79d49', GOLD2 = '#d9b768', ROT = '#a8402f';
const X = [1, 0, 0];

// Gehen (Beine schwingen), Formen aus Paste (uForm), Einfärbung der Paste (uLeben), Auflösen in Licht (uLos)
const GRUND = { kopf: WIND.kopf + ' uniform float uGang,uTakt,uForm; uniform vec3 uVer;', main: WIND.main + `
  vec3 q=p+uVer; float bein=smoothstep(.02,-.5,q.y), seit=clamp(q.x/.07,-1.,1.);
  p.z+=sin(uTakt)*seit*uGang*bein*.26; p.y+=max(0.,cos(uTakt)*seit)*uGang*bein*.07;
  if(uForm<.999){ vec3 r=normalize(q-vec3(0.,.05,0.)+.0001); vec3 l=vec3(0.,-.50,0.)+r*vec3(.30,.15,.30)*(1.+.12*sin(r.x*7.+r.y*5.));
    float m=smoothstep(0.,1.,clamp(uForm*1.7-.7*smoothstep(-.6,.8,q.y),0.,1.)); p+=(l-q)*(1.-m); }` };
const FRAG = { kopf: 'uniform float uLeben,uLos;', main: `
  c=mix(vec3(.86,.63,.17)*(.86+.28*texture2D(uPig,vO.xy*1.7+vO.z).g),c,uLeben);
  if(uLos>.001){ float lo=texture2D(uPig,vO.xy*.9+vO.z*.7).g, th=mix(.2,.8,uLos); if(lo<th) discard; c=mix(vec3(1.,.93,.68),c,smoothstep(.0,.09,lo-th)*(1.-uLos*.6)); }` };

export class Figur {
  constructor(gross = 2) {
    this.o = new THREE.Group(); this.k = new THREE.Group(); this.o.add(this.k); this.k.scale.setScalar(gross); this.gross = gross; this.linien = [];
    this.u = { uGang: { value: 0 }, uTakt: { value: 0 }, uForm: { value: 1 }, uLeben: { value: 1 }, uLos: { value: 0 } };
  }
  // Netz mit Kontur an eine Gruppe hängen; ver: Versatz der Gruppe zum Figurenursprung
  haenge(gruppe, geo, ver = [0, 0, 0], { bild, dicke = 0.8, vert, uniforms } = {}) {
    const VERT = vert ? { kopf: GRUND.kopf + vert.kopf, main: vert.main + GRUND.main } : GRUND, un = { ...this.u, ...uniforms, uVer: { value: V(...ver) } };
    const frag = bild ? { kopf: FRAG.kopf + ' uniform sampler2D uGes;', main: 'c=vO.z>-.01?texture2D(uGes,vUv).rgb:texture2D(uGes,vec2(.5,.97)).rgb; randK=.22;' + FRAG.main } : FRAG;
    if (bild) un.uGes = { value: bild };
    schlank(geo);
    const linie = new THREE.Mesh(geo, tusche({ vert: VERT, uniforms: un, dicke }));
    gruppe.add(new THREE.Mesh(geo, malfarbe({ vert: VERT, frag, uniforms: un })), linie); this.linien.push(linie);
  }
  glied(name, s, p) { // s in Figurenmaßen, Drehpunkt p
    const g = new THREE.Group(), geo = s.fertig(); geo.translate(-p[0], -p[1], -p[2]); g.position.set(...p); this.haenge(g, geo, p); this.k.add(g); this[name] = g; return g;
  }
  los(v) { this.u.uLos.value = v; for (const l of this.linien) l.visible = v < 0.002; }
}

// rechten Arm an die andere Seite spiegeln
function spiegel(s) {
  for (const g of s.t) { for (const n of ['position', 'normal']) { const a = g.attributes[n]; for (let i = 0; i < a.count; i++) a.setX(i, -a.getX(i)); }
    for (const a of Object.values(g.attributes)) for (let i = 0; i < a.count; i += 3) for (let k = 0; k < a.itemSize; k++) { const j = (i + 1) * a.itemSize + k, l = (i + 2) * a.itemSize + k, w = a.array[j]; a.array[j] = a.array[l]; a.array[l] = w; } }
  return s;
}
export const armteil = (sch, ell, hg, fin, fl, haut, dick, finger, daumen = 0.6, links, schmuck) => { const s = new Sammler(); arm(s, sch, ell, hg, haut, dick, schmuck); hand(s, handlage(hg, fin, fl), haut, { finger, daumen, ...(schmuck && { gold: haut }) }); return links ? spiegel(s) : s; };
export const fuss = (s, haut, m, reif = true) => s.gruppe(m, () => { s.R([[0, 0.02, -0.045, 0.027, 0.03], [0, 0.03, 0, 0.034, 0.036], [0, 0.016, 0.07, 0.04, 0.026], [0, 0.008, 0.13, 0.038, 0.017], [0, 0.006, 0.155, 0.022, 0.009]], haut, { seg: 10, n: 3, seite: X }); if (reif) s.K(ring(0.037, 0.007, 5, 16), GOLD, [0, 0.055, 0], [Math.PI / 2, 0, 0]); });
export const FAUST = [1.3, 1.3, 1.3, 1.3], SANFT = [0.25, 0.2, 0.2, 0.28];

export function kopfAn(f, h, kz, farben, { pivot = 0.632, mitte = 0.125, mass = [1, 1, 1], netz = [] } = {}) {
  const g = new THREE.Group(), geo = h.fertig(), n = kopfnetz(...netz); geo.translate(0, -pivot, -kz); n.scale(...mass); n.translate(0, mitte, 0); n.computeVertexNormals(); kontur(n); g.position.set(0, pivot, kz);
  f.haenge(g, n, [0, pivot, kz], { bild: gesicht(farben), dicke: 0.7 }); f.haenge(g, geo, [0, pivot, kz]); f.k.add(g); f.kopf = g;
}

/* ---------- Shiva ---------- */
function shivaRumpf(s, haut) {
  const z = rumpf(s, haut, 0.05);
  // Schlange um den Hals, Gebetsketten aus Rudraksha
  s.R([[0.05, 0.36, 0.125, 0.008, 0.008], [0.1, 0.44, 0.125, 0.017, 0.017], [0.115, 0.55, 0.07, 0.021, 0.021], [0.07, 0.61, -0.03, 0.022, 0.022], [-0.05, 0.615, -0.045, 0.022, 0.022], [-0.105, 0.58, 0.03, 0.022, 0.022], [-0.06, 0.545, 0.105, 0.022, 0.022], [0.05, 0.545, 0.115, 0.022, 0.022], [0.13, 0.6, 0.06, 0.021, 0.021], [0.165, 0.67, 0.04, 0.019, 0.019], [0.16, 0.73, 0.055, 0.036, 0.014], [0.15, 0.765, 0.085, 0.026, 0.015], [0.143, 0.77, 0.115, 0.006, 0.006]], (p) => (Math.sin(p.x * 90 + p.y * 70) > 0.5 ? '#8a8a48' : '#4c6b4a'), { seg: 9, n: 6, seite: X });
  perlen(s, kette(z, 0.115, 0.36, 0.106), 40, 0.0105, '#6d3b28'); perlen(s, kette(z, 0.145, 0.2, 0.11), 50, 0.0115, (i) => (i % 9 ? '#6d3b28' : GOLD2));
  s.R([[-0.15, 0.48, 0.09, 0.005, 0.005], [-0.06, 0.35, 0.115, 0.005, 0.005], [0.06, 0.2, 0.1, 0.005, 0.005], [0.13, 0.12, 0.05, 0.005, 0.005]], '#efe4c6', { seg: 5, n: 4 }); return z;
}
function shivaKopf(f, z, senk) {
  const h = new Sammler(), kz = z(0.7) + 0.02; haare(h, kz, 11, 0.019); ohrschmuck(h, kz);
  const H = '#2b1f1c';
  h.R([[0, 0.9, kz - 0.03, 0.07, 0.08], [0, 0.95, kz - 0.03, 0.06, 0.062], [0, 0.985, kz - 0.028, 0.074, 0.072], [0, 1.03, kz - 0.03, 0.07, 0.068], [0, 1.08, kz - 0.035, 0.042, 0.042], [0.01, 1.11, kz - 0.04, 0.006, 0.006]], H, { seg: 16, n: 4, seite: X });
  for (const [y, r] of [[0.95, 0.063], [1.0, 0.074], [1.045, 0.064]]) h.K(ring(r, 0.012, 6, 24), y === 0.95 ? '#6d3b28' : H, [0, y, kz - 0.03], [Math.PI / 2 - 0.1, 0, 0]);
  h.K(new THREE.TorusGeometry(0.036, 0.0085, 6, 16, Math.PI * 1.05), '#f3ecd6', [0.055, 1.0, kz + 0.04], [0, 0.5, -Math.PI * 0.9]); // Mondsichel
  // Nimbus
  h.K(new THREE.CylinderGeometry(0.24, 0.24, 0.006, 48), '#e4d9b4', [0, 0.88, kz - 0.135], [Math.PI / 2, 0, 0]); h.K(ring(0.24, 0.0075, 6, 48), GOLD, [0, 0.88, kz - 0.135]);
  kopfAn(f, h, kz, { haut: '#a9bac4', dunkel: '#6c808f', lippe: '#a0605a', iris: '#4a2f22', tilak: 'shiva', senk });
}
const FELL = (p) => (Math.sin(p.y * 62 + Math.sin(p.x * 30) * 1.4 + p.z * 9) > 0.55 ? '#5a3524' : '#cf9544');
const SHAUT = '#a3b5c0';

export function shiva() {
  const f = new Figur(2), s = new Sammler(), z = shivaRumpf(s, SHAUT);
  s.R([[0, 0.12, 0.003, 0.148, 0.106], [0, 0.04, 0, 0.18, 0.135], [0, -0.05, 0, 0.196, 0.15], [0, -0.14, 0, 0.2, 0.15]], FELL, { seg: 34, n: 8, seite: X });
  for (const a of [-1, 1]) {
    s.R([[a * 0.085, -0.06, 0, 0.112, 0.135], [a * 0.1, -0.24, 0.005, 0.112, 0.125], [a * 0.105, -0.38, 0.008, 0.106, 0.112], [a * 0.105, -0.41, 0.008, 0.09, 0.095]], FELL, { seg: 24, n: 9, seite: X });
    s.R([[a * 0.1, -0.33, 0, 0.066, 0.072], [a * 0.103, -0.45, 0.008, 0.052, 0.058], [a * 0.106, -0.56, -0.012, 0.055, 0.062], [a * 0.108, -0.72, -0.012, 0.037, 0.042], [a * 0.11, -0.86, -0.005, 0.03, 0.036]], SHAUT, { seg: 12, n: 4, seite: X });
    fuss(s, SHAUT, lage([a * 0.11, -0.9, 0], [0, a * 0.25, 0]));
  }
  s.K(ring(0.15, 0.014, 6, 28), ROT, [0, 0.12, 0.004], [Math.PI / 2, 0, 0], [1, 0.75, 1]);
  s.R([[0.11, 0.12, 0.09, 0.03, 0.01], [0.15, -0.05, 0.145, 0.04, 0.009], [0.16, -0.32, 0.15, 0.05, 0.007]], ROT, { seg: 8, n: 5, seite: X }, (p) => Math.max(0, -p.y) * 0.12);
  f.haenge(f.k, s.fertig()); shivaKopf(f, z, 0.25);
  const sr = [-0.185, 0.505, z(0.5)], hr = [-0.31, 0.33, 0.21];
  f.glied('rechts', armteil(sr, [-0.3, 0.25, -0.01], hr, [0, 0.05, 1], [1, 0, 0], SHAUT, 1, FAUST, 1), sr);
  f.glied('links', armteil(sr, [-0.265, 0.24, 0.02], [-0.245, 0.03, 0.12], [0.05, -1, 0.25], [1, 0, 0.1], SHAUT, 1, SANFT, 0.4, true), [0.185, 0.505, sr[2]]);
  // Dreizack mit Trommel
  const d = new Sammler();
  d.R([[0, -1.22, 0, 0.012, 0.012], [0, 0.85, 0, 0.012, 0.012]], GOLD, { seg: 8, n: 1, seite: X });
  d.K(dreh([[0.012, 0], [0.032, 0.02], [0.016, 0.05], [0.034, 0.08], [0.012, 0.11]], 12), GOLD2, [0, 0.76, 0]);
  d.R([[0, 0.86, 0, 0.016, 0.01], [0, 1.0, 0, 0.02, 0.009], [0, 1.1, 0, 0.03, 0.009], [0, 1.22, 0, 0.002, 0.002]], '#d8d2c0', { seg: 8, n: 4, seite: X });
  for (const a of [-1, 1]) d.R([[0, 0.87, 0, 0.014, 0.01], [a * 0.075, 0.9, 0, 0.014, 0.01], [a * 0.108, 0.99, 0, 0.015, 0.009], [a * 0.095, 1.08, 0, 0.02, 0.008], [a * 0.115, 1.17, 0, 0.002, 0.002]], '#d8d2c0', { seg: 8, n: 5, seite: [0, 0, 1] });
  d.K(dreh([[0.05, 0], [0.05, 0.012], [0.014, 0.055], [0.05, 0.098], [0.05, 0.11]], 14), '#8a4a30', [0.045, 0.6, 0.02], [0, 0, Math.PI / 2 - 0.2]); d.K(ring(0.022, 0.006, 5, 12), ROT, [0, 0.66, 0], [Math.PI / 2, 0, 0]);
  const dz = new THREE.Group(); dz.position.set(hr[0] - sr[0] + 0.035, hr[1] - sr[1], hr[2] - sr[2] + 0.09); f.haenge(dz, d.fertig(), [0, 2, 0]); f.rechts.add(dz); f.dreizack = dz;
  f.hoch = 0.9; return f;
}

// in Meditation, Beine verschränkt, Hände auf den Knien
export function shivaSitzend() {
  const f = new Figur(2), s = new Sammler(), z = shivaRumpf(s, SHAUT);
  s.R([[0, -0.03, -0.02, 0.19, 0.15], [0, 0.05, 0, 0.19, 0.138], [0, 0.11, 0.004, 0.158, 0.116], [0, 0.125, 0.004, 0.142, 0.1]], FELL, { seg: 30, n: 6, seite: X });
  for (const a of [-1, 1]) {
    s.R([[a * 0.07, 0.04, 0.02, 0.09, 0.1], [a * 0.2, 0.06, 0.17, 0.1, 0.1], [a * 0.31, 0.055, 0.27, 0.086, 0.084]], FELL, { seg: 24, n: 9, seite: [0, 1, 0] });
    s.R([[a * 0.28, 0.055, 0.25, 0.07, 0.07], [a * 0.33, 0.05, 0.3, 0.068, 0.068], [a * 0.27, 0.03, 0.385, 0.058, 0.057], [a * 0.12, 0.025 + (a > 0 ? 0.045 : 0), 0.4, 0.045, 0.044], [-a * 0.02, 0.02 + (a > 0 ? 0.055 : 0), 0.385, 0.034, 0.034]], SHAUT, { seg: 12, n: 5, seite: [0, 1, 0] });
    fuss(s, SHAUT, lage([-a * 0.05, 0.02 + (a > 0 ? 0.055 : 0), 0.385], [0, -a * 1.35, a * 0.9]));
  }
  s.K(ring(0.15, 0.014, 6, 28), ROT, [0, 0.125, 0.004], [Math.PI / 2, 0, 0], [1, 0.75, 1]);
  f.haenge(f.k, s.fertig()); shivaKopf(f, z, 1.35);
  const p = [-0.185, 0.505, z(0.5)]; for (const l of [false, true]) f.glied(l ? 'links' : 'rechts', armteil(p, [-0.29, 0.27, 0.06], [-0.29, 0.16, 0.27], [0, -0.1, 1], [0, 1, 0.1], SHAUT, 1, [0.9, 0.1, 0.1, 0.15], 1.2, l), l ? [0.185, p[1], p[2]] : p);
  f.hoch = 0; return f;
}

/* ---------- Parvati ---------- */
// schlicht: dieselbe Gestalt ohne Krone, Nimbus und Nasenring, etwa für die Gelehrte Gargi
export function parvati({ schlicht = false, haut = '#d2a078', gesichtshaut = '#dcab84', ROCK = '#a23a2c', CHOLI = '#3f6d57', TUCH = '#dba646', TUCH2 = '#c98f34', INNEN = '#c08c38', RAND = '#7c2b22' } = {}) {
  const f = new Figur(1.88), s = new Sammler(), h = new Sammler(), kz = 0.03;
  s.R([[0, -0.02, 0, 0.158, 0.12], [0, 0.08, 0, 0.128, 0.1], [0, 0.18, 0.002, 0.105, 0.082], [0, 0.27, 0.008, 0.112, 0.088], [0, 0.345, 0.02, 0.136, 0.112], [0, 0.4, 0.022, 0.146, 0.118], [0, 0.455, 0.01, 0.148, 0.096], [0, 0.505, 0.0, 0.142, 0.076], [0, 0.54, 0, 0.085, 0.06], [0, 0.57, 0.004, 0.048, 0.049], [0, 0.65, 0.012, 0.042, 0.045], [0, 0.74, 0.024, 0.037, 0.042]], (p) => (p.y > 0.275 && p.y < 0.475 + 0.06 * Math.min(1, Math.abs(p.x) * 9) && Math.abs(p.x) < 0.2 ? (p.y < 0.295 ? GOLD2 : CHOLI) : haut), { seg: 40, n: 14, seite: X });
  // weiter, gefältelter Rock mit Goldsaum
  const rock = rohr([[0, 0.075, 0, 0.127, 0.1], [0, 0.03, 0, 0.158, 0.125], [0, -0.1, 0, 0.19, 0.155], [0, -0.35, 0.005, 0.24, 0.205], [0, -0.6, 0.01, 0.3, 0.26], [0, -0.8, 0.012, 0.35, 0.31], [0, -0.885, 0.012, 0.36, 0.32]], { seg: 96, n: 6, seite: X }), rp = rock.attributes.position;
  for (let i = 0; i < rp.count; i++) { const x = rp.getX(i), y = rp.getY(i), z = rp.getZ(i), w = 1 + 0.06 * Math.min(1, Math.max(0, -y * 1.6)) * Math.cos(Math.atan2(z, x) * 24); rp.setX(i, x * w); rp.setZ(i, z * w); } rock.computeVertexNormals();
  s.K(rock, (p) => (p.y < -0.83 ? GOLD : p.y < -0.79 ? RAND : p.y < -0.76 ? GOLD : ROCK), undefined, undefined, undefined, (p) => Math.max(0, -p.y - 0.5) * 0.12);
  for (const a of [-1, 1]) fuss(s, haut, lage([a * 0.09, -0.9, 0.2], [0, a * 0.2, 0]));
  s.K(ring(0.134, 0.012, 6, 28), GOLD, [0, 0.078, 0.002], [Math.PI / 2, 0, 0], [1, 0.79, 1]);
  for (let i = -3; i <= 3; i++) s.K(kugel(8, 6), i % 2 ? ROT : GOLD2, [i * 0.03, 0.06 - 0.003 * (9 - i * i), 0.112 - i * i * 0.0045], undefined, [0.01, 0.017, 0.007]);
  for (let i = 0; i < 5; i++) s.R([[-0.02 + i * 0.01, 0.06, 0.115, 0.01, 0.008], [-0.036 + i * 0.018, -0.2, 0.185, 0.017, 0.011], [-0.06 + i * 0.03, -0.55, 0.275, 0.024, 0.012], [-0.07 + i * 0.035, -0.79, 0.335, 0.026, 0.01]], i % 2 ? TUCH : TUCH2, { seg: 7, n: 4, seite: X }, (p) => Math.max(0, -p.y - 0.3) * 0.08);
  // Schmuck
  s.K(ring(0.068, 0.01, 6, 24), GOLD, [0, 0.548, 0.012], [1.25, 0, 0], [1.05, 1, 1]); s.K(ring(0.09, 0.007, 6, 26), GOLD2, [0, 0.522, 0.024], [1.1, 0, 0], [1.1, 1, 1]);
  for (let i = -3; i <= 3; i++) s.K(kugel(8, 6), i % 2 ? '#3f6d57' : ROT, [i * 0.026, 0.448 + i * i * 0.0052, 0.115 - i * i * 0.0036], undefined, [0.0085, 0.013, 0.007]);
  f.haenge(f.k, s.fertig());
  // Schleier: Doppelfläche über Kopf und Rücken
  const vst = [[0, 0.962, 0.012, 0.03, 0.03], [0, 0.945, 0.006, 0.075, 0.085], [0, 0.88, 0.0, 0.104, 0.125], [0, 0.78, -0.01, 0.12, 0.13], [0, 0.66, -0.02, 0.135, 0.115], [0, 0.53, -0.015, 0.185, 0.115], [0, 0.3, -0.03, 0.225, 0.13], [0, 0, -0.05, 0.25, 0.16], [0, -0.35, -0.08, 0.28, 0.2], [0, -0.6, -0.1, 0.3, 0.24]];
  const seite = (p) => { const a = Math.atan2(p.z + 0.03, Math.abs(p.x)); return p.y < -0.55 || a > 0.1 ? GOLD : TUCH; };
  const bogen = [Math.PI - 0.32, 2 * Math.PI + 0.32], v = new Sammler();
  v.K(rohr(vst, { seg: 26, n: 5, seite: X, bogen }), seite, undefined, undefined, undefined, (p) => Math.max(0, 0.4 - p.y) * 0.22);
  v.K(rohr(vst.map((q) => [q[0], q[1] - 0.004, q[2], q[3] - 0.008, q[4] - 0.008]), { seg: 26, n: 5, seite: X, bogen: [...bogen].reverse() }), INNEN, undefined, undefined, undefined, (p) => Math.max(0, 0.4 - p.y) * 0.22);
  f.haenge(f.k, v.fertig());
  const HA = '#231a1a', y = 0.83;
  h.K(kugel(22, 16), HA, [0, y + 0.018, kz - 0.034], [-0.42, 0, 0], [0.077, 0.1, 0.088]);
  for (const a of [-1, 1]) h.R([[a * 0.01, 0.94, kz + 0.045, 0.02, 0.014], [a * 0.05, 0.915, kz + 0.05, 0.022, 0.014], [a * 0.074, 0.85, kz + 0.025, 0.014, 0.016], [a * 0.076, 0.79, kz + 0.01, 0.006, 0.01]], HA, { seg: 8, n: 4 });
  ohrschmuck(h, kz);
  // Krone, Stirnschmuck, Nasenring
  if (!schlicht) { h.K(dreh([[0.07, 0], [0.078, 0.012], [0.072, 0.03], [0.05, 0.06], [0.054, 0.07], [0.02, 0.12], [0.025, 0.13], [0, 0.17]], 22), GOLD, [0, 0.932, kz - 0.012], [-0.16, 0, 0], [0.98, 1, 1.08]);
  for (let i = -2; i <= 2; i++) h.K(dreh([[0.016, 0], [0.02, 0.016], [0.012, 0.04], [0, 0.062]], 8), i % 2 ? ROT : GOLD2, [i * 0.028, 0.938, kz + 0.066 - i * i * 0.006], [-0.14, i * 0.35, -i * 0.06], [1, i ? 1 : 1.45, 0.45]);
  h.K(kugel(8, 6), GOLD2, [0, 0.9, kz + 0.089], undefined, [0.007, 0.011, 0.005]); h.K(ring(0.0085, 0.0018, 4, 14), GOLD, [0.0135, 0.728, kz + 0.093], [0, 0.6, 0]);
  h.K(new THREE.CylinderGeometry(0.225, 0.225, 0.006, 48), '#ead9a4', [0, 0.87, kz - 0.17], [Math.PI / 2, 0, 0]); h.K(ring(0.225, 0.0075, 6, 48), GOLD, [0, 0.87, kz - 0.17]); }
  kopfAn(f, h, kz, { haut: gesichtshaut, dunkel: '#a06f52', lippe: '#a8392f', iris: '#3a261d', tilak: 'punkt', senk: 0.35 }, { mass: [0.95, 0.97, 0.96] });
  const p = [-0.148, 0.488, 0]; for (const l of [false, true]) f.glied(l ? 'links' : 'rechts', armteil(p, [-0.215, 0.255, 0.03], [-0.12, 0.24, 0.23], [0.25, 0.1, 1], [0.75, 0.6, 0], haut, 0.72, SANFT, 0.4, l), l ? [0.148, p[1], 0] : p);
  f.hoch = 0.9; return f;
}

/* ---------- kindlicher, runder Körper für Ganesha und die Ganas ---------- */
const BAUCH = [[0, -0.09, 0, 0.13, 0.115], [0, -0.02, 0.01, 0.17, 0.16], [0, 0.07, 0.03, 0.185, 0.188], [0, 0.16, 0.026, 0.168, 0.172], [0, 0.25, 0.01, 0.148, 0.132], [0, 0.33, 0, 0.142, 0.105], [0, 0.385, 0, 0.11, 0.08], [0, 0.42, 0, 0.056, 0.055], [0, 0.47, 0.004, 0.046, 0.048], [0, 0.52, 0.006, 0.04, 0.042]];
function kindKoerper(s, haut, tuch, saum) {
  s.R(BAUCH, haut, { seg: 26, n: 6, seite: X }); s.K(kugel(8, 5), '#8a5a3a', [0, 0.075, 0.216], undefined, [0.012, 0.014, 0.006]);
  s.R([[0, 0.045, 0.02, 0.187, 0.182], [0, -0.01, 0.012, 0.19, 0.178], [0, -0.09, 0.005, 0.17, 0.15], [0, -0.13, 0, 0.12, 0.1]], tuch, { seg: 26, n: 5, seite: X });
  for (const a of [-1, 1]) {
    s.R([[a * 0.08, -0.06, 0, 0.098, 0.115], [a * 0.098, -0.2, 0.01, 0.1, 0.108], [a * 0.104, -0.34, 0.008, 0.092, 0.096], [a * 0.104, -0.43, 0, 0.072, 0.076], [a * 0.104, -0.45, 0, 0.05, 0.055]], (p) => (p.y < -0.395 ? saum : Math.sin(p.y * 80) > 0.85 ? '#b9752c' : tuch), { seg: 20, n: 9, seite: X });
    s.R([[a * 0.104, -0.4, 0, 0.048, 0.052], [a * 0.106, -0.52, -0.004, 0.036, 0.04], [a * 0.107, -0.59, 0, 0.034, 0.038]], haut, { seg: 10, n: 3, seite: X }); fuss(s, haut, lage([a * 0.107, -0.625, 0], [0, a * 0.3, 0]));
  }
  for (let i = 0; i < 5; i++) s.R([[-0.024 + i * 0.012, 0.02, 0.198, 0.012, 0.01], [-0.034 + i * 0.017, -0.12, 0.185, 0.016, 0.011], [-0.045 + i * 0.022, -0.36, 0.135, 0.017, 0.008]], i % 2 ? saum : tuch, { seg: 7, n: 4, seite: X }, (p) => Math.max(0, -p.y - 0.1) * 0.12);
  s.K(ring(0.186, 0.014, 6, 30), saum, [0, 0.036, 0.02], [Math.PI / 2 + 0.05, 0, 0], [1, 0.975, 1]);
}
const kindArm = (haut, ell, hg, fin, fl, finger, daumen, links) => { const s = new Sammler(); s.gruppe(lage([0, 0, 0], [0, 0, 0], [1, 1, 1]), () => arm(s, [-0.14, 0.335, 0], ell, hg, haut, 0.92)); hand(s, handlage(hg, fin, fl), haut, { finger, daumen }); return links ? spiegel(s) : s; };
const SCH = [-0.14, 0.335, 0];

// Elefantenkopf: Ursprung am Halsansatz, ein einziger Stoßzahn wie in der Shiva Purana
export function elefantenkopf(s, { grau = '#a39d95', fein = true } = {}) {
  const o = { seg: fein ? 22 : 14, n: fein ? 5 : 3, seite: X };
  s.R([[0, 0.07, -0.14, 0.05, 0.06], [0, 0.12, -0.08, 0.135, 0.14], [0, 0.14, 0.02, 0.16, 0.168], [0, 0.105, 0.105, 0.132, 0.14], [0, 0.03, 0.165, 0.09, 0.095], [0, -0.06, 0.195, 0.066, 0.066], [0, -0.17, 0.2, 0.053, 0.053], [0.012, -0.28, 0.2, 0.044, 0.044], [0.06, -0.365, 0.215, 0.037, 0.037], [0.13, -0.385, 0.24, 0.031, 0.031], [0.175, -0.335, 0.262, 0.026, 0.026], [0.155, -0.295, 0.27, 0.021, 0.021], [0.145, -0.29, 0.272, 0.008, 0.008]], (p) => (p.y < -0.02 && Math.sin(p.y * 210 + p.x * 90) > 0.86 ? '#857e78' : grau), { ...o, n: fein ? 8 : 4 }, (p) => Math.max(0, -p.y - 0.08) * 0.35);
  for (const a of [-1, 1]) {
    s.K(kugel(16, 12), grau, [a * 0.062, 0.225, 0.035], undefined, [0.082, 0.082, 0.095]); // Stirnbuckel
    // Ohr: breiter Fächer, unten spitz, innen rosig gesprenkelt
    const ohr = (g, d) => { const p = g.attributes.position; for (let i = 0; i < p.count; i++) { let x = p.getX(i), y = p.getY(i), zz = p.getZ(i); const u = Math.max(0, -y); x = (x + 0.75) * (1 - 0.5 * u * u) + (0.16 * Math.sin(y * 5)) * Math.max(0, x); p.setXYZ(i, a * x * 0.155 * d, y * (y < 0 ? 0.235 : 0.17) * d, zz * 0.014 + 0.035 * Math.max(0, x) ** 2); } if (a < 0) { const ix = g.index.array; for (let i = 0; i < ix.length; i += 3) { const w = ix[i + 1]; ix[i + 1] = ix[i + 2]; ix[i + 2] = w; } } g.computeVertexNormals(); return g; };
    const wehe = (p) => Math.max(0, Math.abs(p.x) - 0.16) * 0.3;
    s.K(ohr(kugel(26, 18), 1), grau, [a * 0.115, 0.12, -0.03], [0, -a * 0.32, 0], undefined, wehe);
    s.K(ohr(kugel(26, 18), 0.84), (p) => (Math.sin(p.x * 160) * Math.sin(p.y * 150) > 0.62 ? '#a98a7e' : '#cba394'), [a * 0.126, 0.118, -0.017], [0, -a * 0.32, 0], undefined, wehe);
    // Mandelauge mit Lid
    s.gruppe(lage([a * 0.108, 0.118, 0.132], [0, a * 0.72, -a * 0.1]), () => { s.K(kugel(14, 8), '#2a1d19', [0, 0, 0], undefined, [0.035, 0.019, 0.012]); s.K(kugel(14, 8), '#f1e8d3', [0, -0.001, 0.004], undefined, [0.028, 0.013, 0.012]); s.K(kugel(12, 8), '#4a2c1c', [0, 0, 0.0085], undefined, [0.0125, 0.0125, 0.0095]); s.K(kugel(8, 6), '#17110f', [0, 0, 0.0135], undefined, [0.007, 0.007, 0.006]); s.K(kugel(6, 5), '#f7f0df', [0.004, 0.005, 0.0185], undefined, [0.0025, 0.0025, 0.002]);
      s.R([[-0.04, 0.0, 0, 0.004, 0.004], [-0.015, 0.018, 0.005, 0.008, 0.01], [0.015, 0.018, 0.005, 0.008, 0.01], [0.04, 0.0, 0, 0.004, 0.004]], grau, { seg: 6, n: 4 }); s.R([[-0.04, 0.04, -0.004, 0.002, 0.002], [0, 0.052, 0.004, 0.005, 0.004], [0.04, 0.038, -0.006, 0.002, 0.002]], '#4a3a34', { seg: 5, n: 4 }); });
  }
  s.K(ring(0.021, 0.006, 6, 14), GOLD, [0.09, -0.052, 0.222], [0.35, 0.3, 0]);
  s.R([[0.075, 0.0, 0.16, 0.019, 0.019], [0.088, -0.045, 0.21, 0.018, 0.018], [0.108, -0.085, 0.27, 0.013, 0.013], [0.13, -0.075, 0.325, 0.003, 0.003]], '#f3ead2', { seg: 12, n: 4 }); // der eine Stoßzahn
  s.K(kugel(10, 8), grau, [-0.075, -0.015, 0.17], undefined, [0.022, 0.022, 0.018]);
  s.R([[0, -0.015, 0.06, 0.07, 0.05], [0, -0.07, 0.115, 0.045, 0.035], [0, -0.105, 0.145, 0.018, 0.012]], '#93807a', { seg: 12, n: 4, seite: X });
}

export function ganesha() {
  const HAUT = '#d6a062', f = new Figur(1.8), s = new Sammler(), h = new Sammler();
  kindKoerper(s, HAUT, '#c9862f', ROT);
  s.K(ring(0.078, 0.011, 6, 24), GOLD, [0, 0.4, 0.008], [1.2, 0, 0], [1.1, 1, 1]);
  const bk = new THREE.CatmullRomCurve3([V(0, 0.43, -0.07), V(-0.1, 0.4, -0.01), V(-0.115, 0.3, 0.125), V(0, 0.2, 0.195), V(0.115, 0.3, 0.125), V(0.1, 0.4, -0.01)], true); perlen(s, bk, 40, 0.0095, (i) => (i % 5 ? '#efe4c6' : ROT));
  f.haenge(f.k, s.fertig());
  // Knabenkopf mit Haarknoten
  const y = 0.6, H = '#231a1a';
  h.K(kugel(22, 16), H, [0, y + 0.03, -0.014], [-0.42, 0, 0], [0.098, 0.115, 0.108]); h.K(kugel(14, 10), H, [0, y + 0.155, -0.025], undefined, [0.045, 0.042, 0.045]); h.K(ring(0.036, 0.009, 6, 18), GOLD, [0, y + 0.122, -0.022], [Math.PI / 2 - 0.15, 0, 0]);
  for (const a of [-1, 1]) { for (let i = 0; i < 4; i++) h.K(kugel(9, 7), H, [a * (0.086 + 0.004 * i), y + 0.045 - i * 0.034, 0.028 - i * 0.017], undefined, [0.021, 0.024, 0.024]); h.K(ring(0.019, 0.006, 6, 16), GOLD, [a * 0.099, y - 0.06, 0.006], [0, 1.25, 0]); }
  kopfAn(f, h, 0.006, { haut: '#dba76b', dunkel: '#a06e42', lippe: '#a8513f', iris: '#3a261d', tilak: 'punkt', senk: 0 }, { pivot: 0.47, mitte: 0.13, mass: [1.18, 0.96, 1.1] });
  // Elefantenkopf an derselben Stelle, Krone kommt am Schluss dazu
  const e = new Sammler(); elefantenkopf(e); const eg = e.fertig(); eg.scale(1.12, 1.12, 1.12); kontur(eg); f.ekopf = new THREE.Group(); f.ekopf.position.set(0, 0.47, 0.01); f.haenge(f.ekopf, eg, [0, 0.47, 0]); f.k.add(f.ekopf);
  const kr = new Sammler();
  kr.K(dreh([[0.105, 0], [0.118, 0.015], [0.11, 0.032], [0.118, 0.048], [0.1, 0.085], [0.106, 0.098], [0.07, 0.16], [0.076, 0.172], [0.034, 0.23], [0.04, 0.24], [0, 0.3]], 26), (p) => (p.y > 0.375 && p.y < 0.4 ? ROT : GOLD), [0, 0.305, 0.0], [-0.1, 0, 0]);
  for (let i = -3; i <= 3; i++) kr.K(dreh([[0.022, 0], [0.028, 0.022], [0.016, 0.055], [0, 0.085]], 8), i % 2 ? ROT : GOLD2, [i * 0.034, 0.325, 0.118 - i * i * 0.0065], [-0.1, i * 0.27, -i * 0.05], [1, i ? 1 : 1.4, 0.45]);
  for (const [w, yy] of [[0.05, 0.2], [0.055, 0.222], [0.05, 0.244]]) kr.R([[-w, yy + 0.004, 0.158, 0.004, 0.004], [0, yy - 0.008, 0.166, 0.005, 0.004], [w, yy + 0.004, 0.158, 0.004, 0.004]], '#f1e8d3', { seg: 6, n: 4 });
  kr.K(kugel(8, 6), ROT, [0, 0.213, 0.17], undefined, [0.012, 0.016, 0.007]);
  kr.K(new THREE.CylinderGeometry(0.34, 0.34, 0.006, 48), '#ead9a4', [0, 0.17, -0.16], [Math.PI / 2, 0, 0]); kr.K(ring(0.34, 0.011, 6, 48), GOLD, [0, 0.17, -0.16]);
  f.krone = new THREE.Group(); f.haenge(f.krone, kr.fertig(), [0, 0.47, 0]); f.ekopf.add(f.krone);
  // rechte Hand am Stab, linke mit Schale voll Modaks (erst am Ende)
  const hg = [-0.255, 0.2, 0.19];
  f.glied('rechts', kindArm(HAUT, [-0.245, 0.13, 0.0], hg, [0, 0.05, 1], [1, 0, 0], FAUST, 1), SCH);
  const st = new Sammler(); st.R([[0, -0.82, 0, 0.014, 0.014], [0, 0.62, 0, 0.013, 0.013]], '#8a5a36', { seg: 8, n: 1, seite: X }); st.K(kugel(10, 8), GOLD, [0, 0.64, 0], undefined, [0.03, 0.035, 0.03]); for (const q of [-0.8, 0.55]) st.K(ring(0.016, 0.007, 5, 14), GOLD, [0, q, 0], [Math.PI / 2, 0, 0]);
  f.stab = new THREE.Group(); f.stab.position.set(hg[0] - SCH[0] + 0.035, hg[1] - SCH[1], hg[2] + 0.09); f.haenge(f.stab, st.fertig(), [0, 2, 0]); f.rechts.add(f.stab);
  f.glied('links', kindArm(HAUT, [-0.235, 0.13, 0.02], [-0.17, 0.15, 0.24], [0.2, 0.1, 1], [0.15, 1, 0], SANFT, 0.3, true), [0.14, 0.335, 0]);
  const sch = new Sammler(); sch.K(dreh([[0, 0], [0.04, 0.004], [0.085, 0.04], [0.09, 0.05], [0, 0.044]], 18), GOLD, [0, 0, 0]); for (let i = 0; i < 6; i++) sch.K(dreh([[0.028, 0], [0.032, 0.016], [0.014, 0.036], [0, 0.052]], 9), '#f0dfb4', i < 5 ? [Math.cos(i * 1.257) * 0.042, 0.042, Math.sin(i * 1.257) * 0.042] : [0, 0.078, 0]);
  f.schale = new THREE.Group(); f.schale.position.set(0.03, 0.15 - 0.335 + 0.03, 0.31); f.haenge(f.schale, sch.fertig(), [0, 2, 0]); f.links.add(f.schale);
  // zweites Armpaar des Gottes: Lotos und Axt
  const hinten = new Sammler(), hz = kindArm(HAUT, [-0.29, 0.31, -0.05], [-0.345, 0.5, 0.02], [-0.1, 1, 0.1], [0.2, 0, 1], FAUST, 1), h2 = kindArm(HAUT, [-0.29, 0.31, -0.05], [-0.345, 0.5, 0.02], [-0.1, 1, 0.1], [0.2, 0, 1], FAUST, 1, true); hinten.t.push(...hz.t, ...h2.t);
  hinten.R([[-0.35, 0.38, 0.05, 0.009, 0.009], [-0.36, 0.78, 0.05, 0.009, 0.009]], '#8a5a36', { seg: 7, n: 1, seite: X }); hinten.R([[-0.355, 0.72, 0.05, 0.03, 0.012], [-0.41, 0.725, 0.05, 0.05, 0.009], [-0.45, 0.73, 0.05, 0.075, 0.003]], '#d8d2c0', { seg: 10, n: 4, seite: [0, 1, 0] });
  hinten.R([[0.35, 0.42, 0.05, 0.006, 0.006], [0.36, 0.62, 0.05, 0.006, 0.006]], '#6f8449', { seg: 6, n: 1, seite: X }); for (let r = 0; r < 2; r++) for (let i = 0; i < 8; i++) hinten.gruppe(lage([0.36, 0.61, 0.05], [0, i * 0.785 + r * 0.39, 0]), () => hinten.K(kugel(8, 6), r ? '#e3b3a6' : '#cf8a80', [0, 0.04 + r * 0.012, 0.03 - r * 0.014], [0.65 - r * 0.4, 0, 0], [0.019, 0.05, 0.007]));
  f.hinten = new THREE.Group(); f.haenge(f.hinten, hinten.fertig()); f.k.add(f.hinten);
  f.hoch = 0.625; return f;
}

export function gana(i) {
  const HAUT = ['#8d6b52', '#7f8f86', '#b07a50', '#77708a'][i], TUCH = ['#a8402f', '#c39a4a', '#4f7079', '#8f5a34'][i], f = new Figur(1.45 + 0.12 * (i % 3)), s = new Sammler(), h = new Sammler();
  kindKoerper(s, HAUT, TUCH, GOLD); perlen(s, new THREE.CatmullRomCurve3([V(0, 0.43, -0.07), V(-0.1, 0.39, 0), V(-0.09, 0.29, 0.13), V(0, 0.24, 0.17), V(0.09, 0.29, 0.13), V(0.1, 0.39, 0)], true), 24, 0.013, '#6d3b28'); f.haenge(f.k, s.fertig());
  const y = 0.6, H = ['#2b1f1c', '#5a3524', '#231a1a', '#3a2a26'][i]; h.K(kugel(16, 12), H, [0, y + 0.03, -0.016], [-0.42, 0, 0], [0.099, 0.114, 0.107]);
  for (let k = 0; k < 13; k++) { const a = (k / 12) * Math.PI - Math.PI / 2, n = 0.12 + 0.035 * ((k * 7) % 3); h.R([[Math.sin(a) * 0.07, y + 0.06 + Math.cos(a) * 0.05, -0.02, 0.026, 0.026], [Math.sin(a) * 0.11, y + 0.07 + Math.cos(a) * 0.1, -0.04, 0.024, 0.024], [Math.sin(a) * (0.09 + n), y + 0.06 + Math.cos(a) * (0.06 + n), -0.05 - 0.02 * (k % 2), 0.004, 0.004]], H, { seg: 6, n: 3 }); }
  for (const a of [-1, 1]) h.K(ring(0.022, 0.007, 5, 14), GOLD, [a * 0.1, y - 0.06, 0], [0, 1.2, 0]);
  const dunkel = ['#5a4030', '#53625a', '#7a5030', '#4f4a60'][i]; kopfAn(f, h, 0.006, { haut: HAUT, dunkel, lippe: '#8a4438', iris: '#2f1f18', bart: true, tilak: 'shiva', senk: 0 }, { pivot: 0.47, mitte: 0.13, mass: [1.24, 0.93, 1.12] });
  for (const l of [false, true]) f.glied(l ? 'links' : 'rechts', kindArm(HAUT, [-0.25, 0.15, 0.02], [-0.22, 0.16, 0.23], [0, 0.2, 1], [0.4, 0.9, 0], SANFT, 0.5, l), l ? [0.14, 0.335, 0] : SCH);
  f.hoch = 0.625; return f;
}

/* ---------- Elefant ---------- */
export function elefant() {
  const f = new Figur(1), s = new Sammler(), g = '#a39d95', o = { seg: 18, n: 4 };
  s.R([[0, 2.2, 1.15, 0.34, 0.45], [0, 2.12, 0.75, 0.66, 0.8], [0, 2.05, 0, 0.84, 0.94], [0, 2.07, -0.8, 0.82, 0.92], [0, 1.95, -1.4, 0.56, 0.7], [0, 1.9, -1.62, 0.12, 0.25]], g, { ...o, seite: X });
  for (const a of [-1, 1]) {
    s.R([[a * 0.42, 1.8, 0.62, 0.33, 0.36], [a * 0.44, 1.0, 0.66, 0.24, 0.26], [a * 0.44, 0.35, 0.66, 0.22, 0.24], [a * 0.44, 0.02, 0.69, 0.26, 0.28]], g, { ...o, seite: X });
    s.R([[a * 0.42, 1.8, -1.0, 0.34, 0.44], [a * 0.44, 1.0, -1.0, 0.25, 0.29], [a * 0.44, 0.35, -1.06, 0.21, 0.24], [a * 0.44, 0.02, -1.03, 0.25, 0.27]], g, { ...o, seite: X });
    for (const zz of [0.69, -1.03]) for (let i = -1; i <= 1; i++) s.K(kugel(8, 6), '#e2d6c0', [a * 0.44 + i * 0.13, 0.07, zz + 0.25 - Math.abs(i) * 0.05], undefined, [0.06, 0.07, 0.04]);
  }
  s.R([[0, 2.3, -1.52, 0.06, 0.06], [0, 1.8, -1.74, 0.04, 0.04], [0, 1.15, -1.74, 0.03, 0.03], [0, 0.95, -1.74, 0.06, 0.06], [0, 0.8, -1.74, 0.005, 0.005]], g, { seg: 7, n: 3 }, (p) => Math.max(0, 2.2 - p.y) * 0.5);
  f.haenge(f.k, s.fertig(), [0, 2, 0]);
  const k = new Sammler(); elefantenkopf(k); const kg = k.fertig(); kg.scale(3.9, 3.9, 3.9); kontur(kg); f.kopf = new THREE.Group(); f.kopf.position.set(0, 2.25, 1.35); f.haenge(f.kopf, kg, [0, 2, 0]); f.k.add(f.kopf);
  f.hoch = 0; return f;
}
