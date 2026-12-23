// Maße der Welt und alle Höhenfunktionen. Norden ist -z, Einheit Meter.
export const MANDARA = { x: 0, z: -370 };
export const KOPFSEITE = -1; // -1: Kopf und Asuras im Westen (links), 1: im Osten
export const TERRASSE = { zSued: -85, zNord: -95, halb: 4.6, y: 9.5, stufe: 0.35, tritt: 0.62, stufen: 34, treppeHalb: 3.3 };
export const START = { x: 46, z: 128 };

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

const kap = (x) => Math.exp(-(((Math.abs(x) - 56) / 36) ** 4));
export const uferZ = (x) => -109 - 102 * kap(x) - 14 * smooth(110, 170, Math.abs(x)) + (noise(x * 0.06, 3) - 0.5) * 7 * smooth(6, 20, Math.abs(x));

// Abstand zur Talgrenze: negativ im Tal, positiv in den Hügeln. Nach Norden offen.
export function hangAbstand(x, z) {
  const r = 85, qx = Math.abs(x) - (165 - r), qz = z - (172 - r);
  return Math.hypot(Math.max(qx, 0), Math.max(qz, 0)) + Math.min(Math.max(qx, qz), 0) - r;
}

export function treppeY(z) {
  const T = TERRASSE;
  if (z > T.zNord) return T.y;
  return T.y - Math.min(T.stufen, Math.ceil((T.zNord - z) / T.tritt)) * T.stufe;
}

export function gelaende(x, z) {
  const s = z - uferZ(x);
  let h = s > 0 ? 2.1 * (1 - Math.exp(-s / 9)) : Math.max(-7, s * 0.14);
  h += smooth(20, 70, s) * (0.6 + 2.2 * fbm(x * 0.013 + 4, z * 0.013));
  h += 6 * Math.exp(-((x / 24) ** 2) - ((z + 84) / 22) ** 2);
  const d = hangAbstand(x, z);
  h += smooth(-12, 120, d) * (24 + 26 * fbm(x * 0.011 + 9, z * 0.011)) * smooth(-4, 60, s);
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
