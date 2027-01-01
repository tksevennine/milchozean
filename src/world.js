// Maße der Welt und alle Höhenfunktionen. Norden ist -z, Einheit Meter.
export const MANDARA = { x: 0, z: -370 };
export const KOPFSEITE = -1; // -1: Kopf und Asuras im Westen (links), 1: im Osten
export const TERRASSE = { zSued: -85, zNord: -95, halb: 4.6, y: 9.5, stufe: 0.35, tritt: 0.62, stufen: 34, treppeHalb: 3.3 };
export const START = { x: 46, z: 128 };

// Kurukshetra: Ebene hinter einem Pass in den südlichen Hügeln. Der Wagen steht in der Mitte zwischen den Heeren.
export const KURU = { x: 0, z: 455, halb: 34, blick: 357, huegel: { x: -5.5, z: 439 }, nord: 398, sued: 760 };

// Parvatis Palast am Fuß des Kailash: Terrasse hinter einem Sattel in den westlichen Hügeln. Die Türschwelle liegt bei (x, z), die Front zeigt nach Osten.
export const KAIL = { x: -345, z: 48, y: 26 };

// Yamas Haus (Katha Upanishad): eine eigene Welt weit abseits, erreichbar durch das Tor im Tal. Die Türschwelle liegt bei (x, z), Front nach Süden
export const YAMA = { x: 5000, z: 5000, y: 2, ab: 4000, tor: 52, talTor: { x: 14, z: 150 } };
export const TERRASSE_Y = 1.05, FLUSS = { von: 31, bis: 43 };
// Der Bodhi-Baum bei Uruvela: ebenfalls eine eigene Welt, weiter südlich im selben Streifen. Der Sitz liegt bei (x, z), Front nach Süden
export const BODHI = { x: 5000, z: 8000, y: 2, abZ: 6500, tor: 31, talTor: { x: 80, z: 146 } };
// König Janakas Hof in Videha, östlich des Tals. (x, z) ist die Mitte der Halle, die Front zeigt nach Westen.
// Örtliches Maß dort: +z zum Betrachter (Westen), +x nach Süden. Rechts liegt das Gehege mit den tausend Kühen.
export const JAN = { x: 335, z: 12, y: 22 };

export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const mix = (a, b, t) => a + (b - a) * t;
export const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };

export function rng(seed) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const hash = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
export function noise(x, y) {
  const i = Math.floor(x), j = Math.floor(y);
  let f = x - i, g = y - j;
  f = f * f * (3 - 2 * f); g = g * g * (3 - 2 * g);
  return mix(mix(hash(i, j), hash(i + 1, j), f), mix(hash(i, j + 1), hash(i + 1, j + 1), f), g);
}
export const fbm = (x, y) => noise(x, y) * 0.55 + noise(x * 2.1 + 7, y * 2.1) * 0.3 + noise(x * 4.3, y * 4.3 + 3) * 0.15;

// Das Meer steigt wie in der gekippten Perspektive der Miniaturen sanft zum
// Horizont an. So liest man den Strudel vom Ufer aus als Fläche.
export const KIPP = { ab: 235, weich: 30, steil: 0.12, hoch: 42 };
export function meerY(z) {
  const t = -z - KIPP.ab;
  const s = 0.5 * (t + Math.sqrt(t * t + KIPP.weich ** 2));
  return KIPP.hoch * (1 - Math.exp((-KIPP.steil * s) / KIPP.hoch));
}

const kap = (x) => Math.exp(-(((Math.abs(x) - 50) / 34) ** 4));
export const uferZ = (x) => -109 - 114 * kap(x) - 14 * smooth(110, 170, Math.abs(x)) + (noise(x * 0.06, 3) - 0.5) * 7 * smooth(6, 20, Math.abs(x));

// Abstand zur Talgrenze: negativ im Tal, positiv in den Hügeln. Nach Norden offen.
export function hangAbstand(x, z) {
  const r = 85, qx = Math.abs(x) - (165 - r), qz = z - (172 - r);
  return Math.hypot(Math.max(qx, 0), Math.max(qz, 0)) + Math.min(Math.max(qx, qz), 0) - r;
}

// Weg vom Startpunkt über den Pass zur Ebene
export const wegX = (z) => 46 * (1 - smooth(185, 335, z));
const wegY = (z) => (z < 350 ? mix(3, 23, smooth(178, 335, z)) : mix(23, 2.4, smooth(352, 432, z)));

// Weg vom Startpunkt nach Westen hinauf zum Palast
export const wegZ = (x) => KAIL.z + 80 * smooth(-70, 46, x);
const wegWY = (x) => mix(3, KAIL.y, smooth(165, 292, -x));

// Boden in Yamas Welt, örtliches Maß: Terrasse vor dem Haus mit drei Stufen, gewölbte Brücke über den Fluss Vaitarani
export function yamaBoden(x, z) {
  if (z < 7.8) return Math.abs(x) > 18.5 ? 0 : TERRASSE_Y * Math.max(0, 1 - Math.ceil(Math.max(0, z - 6) / 0.6) / 3);
  const u = (z - 37) / 7.6; if (Math.abs(x) < 2.6 && Math.abs(u) < 1) return 1.5 * (1 - u * u);
  return 0;
}
const kasten = (x, z, b, z0, z1, w = 5) => Math.max(smooth(b - w, b, Math.abs(x)), 1 - smooth(z0, z0 + w, z), smooth(z1 - w, z1, z));
const yamaGrenze = (x, z) => Math.min(kasten(x, z, 19, 8, 33.5, 4), kasten(x, z, 1.9, 24, 52, 0.7), kasten(x, z, 12, 41, 56, 4));
const bodhiGrenze = (x, z) => Math.min(kasten(x, z, 17, 5.2, 26, 4), kasten(x, z, 1.9, 18, 35, 0.7));
// Weg vom Startpunkt nach Osten zu Janakas Hof
export const wegOZ = (x) => JAN.z + (128 - JAN.z) * (1 - smooth(46, 170, x));
const wegOY = (x) => mix(3, JAN.y, smooth(165, 285, x));
// Hof und Weide im örtlichen Maß: vorn eben, nach hinten und rechts steigt die Weide an wie in der gekippten
// Perspektive der Miniaturen, damit man die ganze Herde sieht. Hinter dem Kamm verschwindet sie.
export function hofY(x, z) {
  const s = Math.min(300, Math.hypot(Math.max(0, x - 22), Math.max(0, -24 - z)));
  return JAN.y + (0.13 * s * s) / (s + 6) + 0.0006 * s * s - 0.0062 * Math.max(0, s - 185) ** 2;
}

// Widerstand der Hügel, 0 frei bis 1 fest. Frei sind Tal, Passweg und das Feld zwischen den Heeren
export function grenze(x, z) {
  if (x > YAMA.ab && z > BODHI.abZ) return bodhiGrenze(x - BODHI.x, z - BODHI.z);
  if (x > YAMA.ab) return yamaGrenze(x - YAMA.x, z - YAMA.z);
  const tal = smooth(3, 34, hangAbstand(x, z));
  if (tal === 0) return tal;
  if (x < -130 && z < 150) {
    const q = Math.abs(z - KAIL.z), l = x - KAIL.x; // l: Abstand vor der Palastfront
    return Math.min(tal, Math.max(smooth(5, 13, Math.abs(z - wegZ(x))), smooth(300, 308, -x)), Math.max(smooth(18, 25, q), 1 - smooth(8, 14, l), smooth(50, 58, l)));
  }
  if (x > 130 && z < 150) {
    const lx = z - JAN.z, lz = JAN.x - x;
    return Math.min(tal, Math.max(smooth(5, 13, Math.abs(z - wegOZ(x))), smooth(296, 304, x)), Math.max(smooth(17, 23, Math.abs(lx)), 1 - smooth(9, 13, lz), smooth(50, 58, lz)));
  }
  if (z < 150) return tal;
  const pass = Math.max(smooth(6, 15, Math.abs(x - wegX(z))), smooth(425, 440, z));
  const feld = Math.max(smooth(KURU.halb - 9, KURU.halb - 2, Math.abs(x)), 1 - smooth(KURU.nord, KURU.nord + 14, z), smooth(KURU.sued - 90, KURU.sued, z));
  return Math.min(tal, pass, feld);
}

export function treppeY(z) {
  const T = TERRASSE;
  if (z > T.zNord) return T.y;
  return T.y - Math.min(T.stufen, Math.ceil((T.zNord - z) / T.tritt)) * T.stufe;
}

export function gelaende(x, z) {
  if (x > YAMA.ab && z > BODHI.abZ) return BODHI.y;
  if (x > YAMA.ab) return YAMA.y + yamaBoden(x - YAMA.x, z - YAMA.z);
  const s = z - uferZ(x);
  let h = s > 0 ? 2.1 * (1 - Math.exp(-s / 9)) : Math.max(-7, s * 0.14);
  h += smooth(20, 70, s) * (0.6 + 2.2 * fbm(x * 0.013 + 4, z * 0.013));
  h += 6 * Math.exp(-((x / 24) ** 2) - ((z + 84) / 22) ** 2);
  const d = hangAbstand(x, z);
  h += smooth(-12, 120, d) * (16 + 21 * fbm(x * 0.011 + 9, z * 0.011)) * smooth(-4, 60, s) * (1 - smooth(300, 400, z));
  // Unter den Heeren steigt der Boden sacht an, wie in der gekippten Perspektive der Miniaturen: So sieht man die hinteren Reihen
  if (z > 415 && z < 465) h += 3.4 * Math.exp(-(((x - KURU.huegel.x) / 6) ** 2) - ((z - KURU.huegel.z) / 5.5) ** 2); // kleine Kuppe: von hier sieht man den beiden ins Gesicht
  if (z > 395) h += smooth(395, 450, z) * (0.11 * clamp(Math.abs(x) - KURU.halb + 4, 0, 190) + 0.03 * clamp(z - 520, 0, 1100));
  if (z > 165 && z < 450) h = mix(h, wegY(z), (1 - smooth(9, 36, Math.abs(x - wegX(z)))) * smooth(165, 200, z) * (1 - smooth(425, 450, z)));
  if (x < -140 && z < 160) {
    h = mix(h, wegWY(x), (1 - smooth(8, 32, Math.abs(z - KAIL.z))) * smooth(140, 185, -x));
    const dx = Math.max(-385 - x, x + 290, 0), dz = Math.max(Math.abs(z - KAIL.z) - 32, 0);
    h = mix(h, KAIL.y, 1 - smooth(0, 30, Math.hypot(dx, dz)));
  }
  if (x > 140 && x < 760 && z < 190) {
    h = mix(h, wegOY(x), (1 - smooth(8, 32, Math.abs(z - JAN.z))) * smooth(140, 185, x));
    const lx = z - JAN.z, lz = JAN.x - x, dx = Math.max(-27 - lx, lx - 114, 0), dz = Math.max(lz - 56, -350 - lz, 0);
    h = mix(h, hofY(lx, lz), 1 - smooth(0, 38, Math.hypot(dx, dz)));
  }
  if (z < TERRASSE.zNord + 3) {
    const unter = treppeY(Math.min(z, TERRASSE.zNord) - 0.7) - 0.5;
    if (h > unter) h = mix(unter, h, smooth(4.2, 9, Math.abs(x)));
  }
  return h;
}

const SUEDSTUFEN = 4;
export function boden(x, z) {
  const T = TERRASSE, g = gelaende(x, z);
  if (Math.abs(x) < T.halb && z <= T.zSued && z >= T.zNord) return T.y;
  if (Math.abs(x) < T.treppeHalb) {
    if (z < T.zNord && z > T.zNord - T.stufen * T.tritt) return Math.max(g, treppeY(z));
    if (z > T.zSued && z < T.zSued + SUEDSTUFEN * 0.6) return Math.max(g, T.y - Math.ceil((z - T.zSued) / 0.6) * T.stufe);
  }
  return g;
}
