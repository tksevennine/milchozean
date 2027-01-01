import * as THREE from 'three';
import { rng } from './world.js';
import { LEICHT } from './geraet.js';

const TAU = Math.PI * 2;
function leinwand(w, h, malen, wrap = THREE.RepeatWrapping) {
  const c = document.createElement('canvas');
  const k = LEICHT && w > 1024 ? 1024 / w : 1, g = c.getContext('2d');
  c.width = w * k; c.height = h * k; g.scale(k, k);
  malen(g, w, h);
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = wrap;
  t.anisotropy = 4;
  return t;
}

// Kachelbares Pigmentrauschen. r: große Wolken, g: Flecken, b: Papierkorn
export function pigment() {
  const N = 256, r = rng(7), data = new Uint8Array(N * N * 4);
  const lage = (p) => {
    const g = Float32Array.from({ length: p * p }, r), o = new Float32Array(N * N);
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      const u = (x / N) * p, v = (y / N) * p, i = u | 0, j = v | 0;
      let f = u - i, k = v - j; f = f * f * (3 - 2 * f); k = k * k * (3 - 2 * k);
      const a = g[j * p + i], b = g[j * p + ((i + 1) % p)], c = g[((j + 1) % p) * p + i], d = g[((j + 1) % p) * p + ((i + 1) % p)];
      o[y * N + x] = (a + (b - a) * f) * (1 - k) + (c + (d - c) * f) * k;
    }
    return o;
  };
  const [a, b, c, d, e, f] = [4, 8, 16, 32, 64, 128].map(lage);
  for (let i = 0; i < N * N; i++) {
    data[i * 4] = 255 * (a[i] * 0.4 + b[i] * 0.35 + c[i] * 0.25);
    data[i * 4 + 1] = 255 * (c[i] * 0.45 + d[i] * 0.35 + e[i] * 0.2);
    data[i * 4 + 2] = 255 * (e[i] * 0.4 + f[i] * 0.6);
    data[i * 4 + 3] = 255;
  }
  const t = new THREE.DataTexture(data, N, N);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter;
  t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true;
  return t;
}

// Laub als Reihen kleiner Blattrosetten, nur Helligkeit
export const laub = () => leinwand(512, 512, (g, W) => {
  g.fillStyle = '#383838'; g.fillRect(0, 0, W, W);
  const r = rng(3);
  for (let n = 0; n < 420; n++) {
    const x = r() * W, y = r() * W, s = 9 + r() * 8, hell = 0.35 + (n / 420) * 0.6, dreh = r() * TAU;
    for (const [ox, oy] of [[0, 0], [W, 0], [-W, 0], [0, W], [0, -W]]) for (let k = 0; k < 6; k++) {
      g.save(); g.translate(x + ox, y + oy); g.rotate(dreh + (k * TAU) / 6);
      g.beginPath(); g.ellipse(s * 0.75, 0, s * 0.72, s * 0.3, 0, 0, TAU);
      g.fillStyle = `rgb(${(hell * 235) | 0},${(hell * 235) | 0},${(hell * 235) | 0})`; g.fill();
      g.lineWidth = 1.3; g.strokeStyle = '#222'; g.stroke(); g.restore();
    }
  }
});

// Rautenschuppen. r: Fläche der Schuppe, g: Kontur, b: Zierfleck
export const schuppen = () => leinwand(256, 256, (g, W) => {
  g.fillStyle = 'rgb(60,0,0)'; g.fillRect(0, 0, W, W);
  const n = 4, s = W / n;
  g.globalCompositeOperation = 'source-over';
  for (let j = -1; j <= n * 2; j++) for (let i = -1; i <= n; i++) {
    const x = (i + (j & 1 ? 0.5 : 0)) * s, y = (j * s) / 2;
    const zier = (((i % 4) + 4) % 4 === 1 && ((j % 8) + 8) % 8 === 2) || (((i % 4) + 4) % 4 === 3 && ((j % 8) + 8) % 8 === 6);
    const v = g.createLinearGradient(x, y, x + s, y);
    const b = zier ? 255 : 0;
    v.addColorStop(0, `rgb(90,0,${b})`); v.addColorStop(1, `rgb(230,0,${b})`);
    g.beginPath(); g.moveTo(x, y + s / 2);
    g.quadraticCurveTo(x + s * 0.3, y + s * 0.1, x + s / 2, y); g.quadraticCurveTo(x + s * 0.85, y + s * 0.2, x + s, y + s / 2);
    g.quadraticCurveTo(x + s * 0.85, y + s * 0.8, x + s / 2, y + s); g.quadraticCurveTo(x + s * 0.3, y + s * 0.9, x, y + s / 2);
    g.fillStyle = v; g.fill();
    g.lineWidth = 5; g.strokeStyle = `rgb(120,255,0)`; g.stroke();
  }
});

// Panzer von oben: Wirbelschilde, Rippenschilde, Randschilde mit Goldlinien
export const panzer = () => leinwand(2048, 2048, (g, W) => {
  const M = W / 2;
  g.fillStyle = '#26473f'; g.fillRect(0, 0, W, W);
  const P = (r, a) => [Math.cos(a) * r, Math.sin(a) * r];
  const farben = ['#2c5a50', '#2f6159', '#2a5550', '#356556', '#2d5c5c'];
  let nr = 0;
  const schild = (pts) => {
    const cx = pts.reduce((s, p) => s + p[0], 0) / pts.length, cy = pts.reduce((s, p) => s + p[1], 0) / pts.length;
    const zug = (k) => {
      g.beginPath();
      const q = pts.map(([x, y]) => [M + (cx + (x - cx) * k) * M, M + (cy + (y - cy) * k) * M]);
      for (let i = 0; i < q.length; i++) {
        const a = q[i], b = q[(i + 1) % q.length], m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
        const v = q[(i + q.length - 1) % q.length], e = 0.86;
        if (!i) g.moveTo(a[0] * e + v[0] * (1 - e), a[1] * e + v[1] * (1 - e));
        else g.lineTo(a[0] * e + v[0] * (1 - e), a[1] * e + v[1] * (1 - e));
        g.quadraticCurveTo(a[0], a[1], a[0] * e + b[0] * (1 - e), a[1] * e + b[1] * (1 - e));
        g.lineTo(m[0], m[1]);
      }
      g.closePath();
    };
    zug(0.97); g.fillStyle = farben[nr++ % farben.length]; g.fill();
    g.strokeStyle = '#142a27'; g.lineWidth = 15; g.stroke();
    zug(0.9); g.strokeStyle = '#c49a48'; g.lineWidth = 6; g.stroke();
    zug(0.68); g.fillStyle = 'rgba(16,40,40,.28)'; g.fill(); g.strokeStyle = 'rgba(196,154,72,.75)'; g.lineWidth = 3; g.stroke();
    zug(0.44); g.fillStyle = 'rgba(16,40,40,.3)'; g.fill(); g.strokeStyle = 'rgba(196,154,72,.55)'; g.lineWidth = 2.5; g.stroke();
  };
  const ring = (n, r0, r1, v) => {
    for (let i = 0; i < n; i++) {
      const a = ((i + v) / n) * TAU, b = ((i + 1 + v) / n) * TAU, m = (a + b) / 2;
      schild([P(r0, a), P(r1, a), P(r1 * 1.015, m), P(r1, b), P(r0, b), P(r0 * 1.03, m)]);
    }
  };
  ring(6, 0.05, 0.4, 0); ring(14, 0.42, 0.79, 0.5); ring(32, 0.8, 0.995, 0);
}, THREE.ClampToEdgeWrapping);

// Sandsteinband mit Lotosblättern, Rosetten und Perlstäben
export const zierband = () => leinwand(512, 256, (g, W, H) => {
  g.fillStyle = '#c69a6c'; g.fillRect(0, 0, W, H);
  const dunkel = '#6e4630', hell = '#dfba8a', gold = '#b8893c';
  g.lineWidth = 5; g.strokeStyle = dunkel;
  for (const y of [8, 34, 178, 206]) { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); }
  g.fillStyle = gold; g.fillRect(0, 180, W, 24);
  for (let x = 16; x < W; x += 32) {
    g.beginPath(); g.arc(x, 21, 7, 0, TAU); g.fillStyle = hell; g.fill(); g.lineWidth = 3; g.stroke();
    g.beginPath(); g.moveTo(x - 16, 206); g.quadraticCurveTo(x - 13, 240, x, 254); g.quadraticCurveTo(x + 13, 240, x + 16, 206);
    g.fillStyle = hell; g.fill(); g.stroke();
  }
  for (let x = 64; x < W; x += 128) {
    g.beginPath(); g.moveTo(x - 50, 176); g.lineTo(x - 50, 100); g.quadraticCurveTo(x - 46, 62, x, 44);
    g.quadraticCurveTo(x + 46, 62, x + 50, 100); g.lineTo(x + 50, 176); g.closePath();
    g.fillStyle = '#a5714a'; g.fill(); g.lineWidth = 5; g.stroke();
    for (let k = 0; k < 8; k++) {
      g.save(); g.translate(x, 120); g.rotate((k * TAU) / 8);
      g.beginPath(); g.ellipse(20, 0, 17, 8, 0, 0, TAU); g.fillStyle = hell; g.fill(); g.lineWidth = 3; g.stroke(); g.restore();
    }
    g.beginPath(); g.arc(x, 120, 8, 0, TAU); g.fillStyle = gold; g.fill(); g.stroke();
  }
});

// Bildrahmen für border-image: 9 Felder, Kachel = Ranke mit Blüte
export function rahmenBild() {
  const s = 60, c = document.createElement('canvas'); c.width = c.height = s * 3;
  const g = c.getContext('2d'), L = s * 3;
  const quadrat = (i, f) => { g.fillStyle = f; g.fillRect(i, i, L - 2 * i, L - 2 * i); };
  quadrat(0, '#dccba3'); quadrat(9, '#4a2219'); quadrat(11, '#b58c40'); quadrat(14, '#7c3123'); quadrat(47, '#b58c40'); quadrat(50, '#4a2219'); quadrat(52, '#e3d5b0');
  quadrat(57, '#4a2219');
  g.clearRect(s, s, s, s);
  g.clearRect(59, 59, L - 118, L - 118);
  const bluete = (x, y, r) => {
    for (let k = 0; k < 6; k++) {
      const a = (k * TAU) / 6;
      g.beginPath(); g.ellipse(x + Math.cos(a) * r * 0.6, y + Math.sin(a) * r * 0.6, r * 0.5, r * 0.28, a, 0, TAU);
      g.fillStyle = '#e2c99a'; g.fill();
    }
    g.beginPath(); g.arc(x, y, r * 0.26, 0, TAU); g.fillStyle = '#b58c40'; g.fill();
  };
  const seite = () => {
    g.strokeStyle = '#a9a468'; g.lineWidth = 2.4;
    g.beginPath(); g.moveTo(s, 30.5); g.bezierCurveTo(s + 15, 15, s + 15, 15, s + 30, 30.5); g.bezierCurveTo(s + 45, 46, s + 45, 46, s + 60, 30.5); g.stroke();
    bluete(s + 30, 30.5, 11); bluete(s + 13, 38, 5); bluete(s + 47, 23, 5);
  };
  for (let k = 0; k < 4; k++) { seite(); bluete(30.5, 30.5, 14); g.translate(L, 0); g.rotate(Math.PI / 2); }
  return c.toDataURL();
}
