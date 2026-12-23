// Malt die vorläufigen Gestalten im Browser auf Canvas. Aufruf über scripts/schaetze-malen.mjs
const TAU = Math.PI * 2, INK = '#3b241b', GOLD = '#cf9f45', GOLD2 = '#e6c77c', GOLDD = '#7a4d1f';
let g;
const misch = (a, b, t) => { const p = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)), A = p(a), B = p(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join(''); };
// Weiche Kurve durch Punkte; dritter Wert 1 = Ecke
function kurve(pts, zu = false) {
  const p = new Path2D(), n = pts.length, P = (i) => (zu ? pts[(i + n) % n] : pts[Math.max(0, Math.min(n - 1, i))]);
  p.moveTo(pts[0][0], pts[0][1]);
  for (let i = 0; i < (zu ? n : n - 1); i++) {
    const a = P(i - 1), b = P(i), c = P(i + 1), d = P(i + 2), k = 1 / 6;
    const b1 = b[2] ? b : [b[0] + (c[0] - a[0]) * k, b[1] + (c[1] - a[1]) * k], c1 = c[2] ? c : [c[0] - (d[0] - b[0]) * k, c[1] - (d[1] - b[1]) * k];
    p.bezierCurveTo(b1[0], b1[1], c1[0], c1[1], c[0], c[1]);
  }
  if (zu) p.closePath(); return p;
}
const spiegel = (h, m = 500) => [...h, ...[...h].reverse().filter(([x]) => Math.abs(x - m) > 0.5).map(([x, y, e]) => [2 * m - x, y, e])];
// Fläche mit Randschattierung wie im Pardaz der Miniaturen
function male(p, f, { sch, b = 26, a = 0.5, k = 3, ink = INK, innen, licht = 0.25 } = {}) {
  g.save(); g.fillStyle = f; g.fill(p); g.clip(p);
  if (innen) innen();
  const basis = typeof f === 'string' ? f : '#8a6a4a';
  g.filter = `blur(${Math.max(1.5, b * 0.38)}px)`; g.globalAlpha = a; g.strokeStyle = sch || misch(basis, '#4a2418', 0.62); g.lineWidth = b; g.stroke(p);
  if (licht) { g.translate(b * 0.32, b * 0.42); g.globalAlpha = licht; g.strokeStyle = misch(basis, '#3a1c14', 0.6); g.lineWidth = b * 0.8; g.stroke(p); }
  g.restore();
  if (k) { g.lineJoin = g.lineCap = 'round'; g.strokeStyle = ink; g.lineWidth = k; g.stroke(p); }
}
const strich = (pts, w = 2.5, f = INK, a = 1) => { g.save(); g.globalAlpha = a; g.lineCap = 'round'; g.strokeStyle = f; g.lineWidth = w; g.stroke(kurve(pts)); g.restore(); };
const rund = (x, y, r) => { const p = new Path2D(); p.ellipse(x, y, r, r, 0, 0, TAU, true); return p; };
const kreis = (x, y, r, ry = r, w = 0) => { const p = new Path2D(); p.ellipse(x, y, r, ry, w, 0, TAU); return p; };
function abtasten(pts, n) {
  const o = [], m = pts.length - 1, P = (i) => pts[Math.max(0, Math.min(m, i))];
  for (let i = 0; i <= n; i++) { const u = (i / n) * m, s = Math.min(m - 1, Math.floor(u)), t = u - s, [a, b, c, d] = [P(s - 1), P(s), P(s + 1), P(s + 2)];
    o.push([0, 1].map((k) => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t * t * t))); }
  return o;
}
function bandform(pts, br, n = 26) { // Band mit wechselnder Breite
  const q = abtasten(pts, n), L = [], R = [];
  q.forEach((p, i) => { const a = q[Math.max(0, i - 1)], b = q[Math.min(n, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, u = (i / n) * (br.length - 1), s = Math.min(br.length - 2, Math.floor(u)), w = (br[s] + (br[s + 1] - br[s]) * (u - s)) / 2, nx = -(b[1] - a[1]) / l, ny = (b[0] - a[0]) / l; L.push([p[0] + nx * w, p[1] + ny * w]); R.push([p[0] - nx * w, p[1] - ny * w]); });
  return kurve([...L, ...R.reverse()], true);
}
const band = (pts, br, f, o) => male(bandform(pts, br), f, { b: 16, ...o });
function perlen(pts, r, f = '#f1e6ca', n) { const q = abtasten(pts, 200); let l = 0; const s = [0]; for (let i = 1; i < q.length; i++) s.push((l += Math.hypot(q[i][0] - q[i - 1][0], q[i][1] - q[i - 1][1]))); const m = n || Math.max(1, Math.round(l / (r * 2.15))); let j = 0;
  for (let i = 0; i <= m; i++) { while (j < s.length - 1 && s[j] < (i / m) * l) j++; const [x, y] = q[j]; g.fillStyle = f; g.fill(kreis(x, y, r)); g.lineWidth = Math.max(1, r * 0.28); g.strokeStyle = INK; g.stroke(kreis(x, y, r)); g.fillStyle = '#fffaf0a0'; g.fill(kreis(x - r * 0.3, y - r * 0.3, r * 0.3)); } }
function juwel(x, y, r, f = '#a8322a', ry = r * 1.2) { male(kreis(x, y, r * 1.5, ry * 1.4), GOLD, { b: 5, k: 1.8 }); male(kreis(x, y, r, ry), f, { b: 4, k: 1.4 }); g.fillStyle = '#ffffffa0'; g.fill(kreis(x - r * 0.3, y - ry * 0.35, r * 0.28)); }
const lage = (x, y, w, s, f) => { g.save(); g.translate(x, y); g.rotate(w); g.scale(s, Math.abs(s)); f(); g.restore(); };

function nimbus(x, y, r, { innen = '#f0dc96', aussen = '#d9ab4e' } = {}) {
  g.save(); const v = g.createRadialGradient(x, y, r * 0.2, x, y, r); v.addColorStop(0, '#fbf1c9'); v.addColorStop(0.72, innen); v.addColorStop(1, aussen); g.fillStyle = v; g.fill(kreis(x, y, r));
  for (let i = 0; i < 72; i++) { const a = (i / 72) * TAU; g.beginPath(); g.moveTo(x + Math.cos(a) * r * 0.55, y + Math.sin(a) * r * 0.55); g.lineTo(x + Math.cos(a) * r * (i % 2 ? 0.9 : 0.84), y + Math.sin(a) * r * (i % 2 ? 0.9 : 0.84)); g.strokeStyle = '#b8843a'; g.globalAlpha = 0.55; g.lineWidth = 1.8; g.stroke(); }
  g.globalAlpha = 1; g.strokeStyle = GOLD; g.lineWidth = 9; g.stroke(kreis(x, y, r - 5)); g.strokeStyle = GOLDD; g.lineWidth = 2; g.stroke(kreis(x, y, r)); g.stroke(kreis(x, y, r - 10)); g.restore();
}

// Gesicht von vorn, leicht gesenkter ruhiger Blick
function gesicht(x, y, s, haut, { lippen = '#a5463c', frau = false, tilak, braue = '#2b1b17', drittes = false } = {}) {
  lage(x, y, 0, s, () => {
    for (const m of [-1, 1]) { male(kurve([[m * 55, -14], [m * 69, -20], [m * 73, 2], [m * 67, 26], [m * 57, 30]], true), haut, { b: 10, k: 2.2 }); strich([[m * 63, -8], [m * 67, 4], [m * 62, 18]], 1.6, INK, 0.6); }
    const k = frau ? 0 : 3;
    male(kurve([[0, -84], [36, -78], [57, -48], [61, -8], [55 + k, 28], [39 + k, 60], [17, 80 + k], [0, 85 + k], [-17, 80 + k], [-39 - k, 60], [-55 - k, 28], [-61, -8], [-57, -48], [-36, -78]], true), haut, { b: 22, a: 0.42, k: 2.8, innen: () => {
      g.save(); g.filter = 'blur(9px)'; g.fillStyle = frau ? '#d0705a' : '#b8705a'; g.globalAlpha = frau ? 0.34 : 0.18; g.fill(kreis(-36, 30, 15, 11)); g.fill(kreis(36, 30, 15, 11)); g.globalAlpha = 0.4; g.fillStyle = misch(haut, '#5a2c1c', 0.5); g.fill(kreis(-27, -7, 24, 10)); g.fill(kreis(27, -7, 24, 10)); g.fillStyle = misch(haut, '#fff6e0', 0.7); g.globalAlpha = 0.7; g.fill(kreis(-1, 8, 4, 22)); g.fill(kreis(0, -52, 24, 12)); g.fill(kreis(0, 72, 9, 5)); g.restore(); } });
    for (const m of [-1, 1]) {
      const X = (a) => a.map(([u, v, e]) => [m * u, v, e]);
      const auge = kurve(X([[11, 2, 1], [20, -5], [31, -8], [43, -5], [54, -5, 1], [44, 4], [31, 7.5], [19, 6]]), true);
      g.fillStyle = '#f4ead4'; g.fill(auge); g.save(); g.clip(auge); g.fillStyle = '#4a2a18'; g.fill(kreis(m * 31, 0, 8.2)); g.fillStyle = '#1a0f0c'; g.fill(kreis(m * 31, 0, 4.6)); g.fillStyle = '#fff'; g.fill(kreis(m * 31 - 2.6, -2.8, 1.5)); g.fillStyle = '#5a2c1c50'; g.fill(kreis(m * 32, -9, 26, 5)); g.restore();
      strich(X([[10, 2], [20, -5.5], [31, -8.5], [43, -5.5], [59, -8]]), 4, '#1f1310'); strich(X([[12, 3], [20, 6.5], [31, 8], [44, 4.5], [54, -4]]), 1.6, INK, 0.8);
      strich(X([[15, -9], [31, -15], [49, -11]]), 1.6, INK, 0.6);
      g.fillStyle = braue; g.fill(kurve(X([[8, -20, 1], [24, -30], [42, -31], [60, -21, 1], [43, -26], [24, -24]]), true));
      strich(X([[8, 31], [12, 27], [10, 22]]), 2, INK, 0.75);
    }
    strich([[-6, -14], [-5, 4], [-8, 20], [-9, 27]], 1.8, INK, 0.5); strich([[-7, 32], [0, 36], [7, 32]], 2.2, INK, 0.85);
    g.fillStyle = lippen; g.fill(kurve([[-19, 53, 1], [-7, 48.5], [0, 50.5], [7, 48.5], [19, 53, 1], [9, 61], [0, 63], [-9, 61]], true)); strich([[-21, 52], [-8, 54], [0, 55], [8, 54], [21, 52]], 1.9, '#5a1f1a'); strich([[-7, 67], [0, 68.5], [7, 67]], 1.5, INK, 0.4);
    if (tilak) tilak(); 
    if (drittes) { const d = kurve([[0, -65, 1], [6.5, -54], [6.5, -47], [0, -36, 1], [-6.5, -47], [-6.5, -54]], true); g.fillStyle = '#f4ead4'; g.fill(d); g.fillStyle = '#5a2a18'; g.fill(kreis(0, -50, 4, 5)); g.strokeStyle = INK; g.lineWidth = 2; g.stroke(d); }
  });
}
// Hände: Handgelenk im Ursprung, Finger nach -y
function hand(x, y, w, s, haut, art, m = 1) {
  lage(x, y, w, s, () => { g.scale(m, 1); const o = { b: 7, k: 2, a: 0.4, licht: 0.12 };
    if (art === 'offen') {
      band([[15, -12], [27, -22], [33, -38]], [15, 13, 8], haut, o);
      [[-14, 31, -0.13], [-5, 40, -0.04], [5, 41, 0.03], [14, 33, 0.12]].forEach(([u, l, r]) => band([[u, -38], [u + r * l * 0.5, -40 - l * 0.55], [u + r * l, -42 - l]], [11.5, 10.5, 6.5], haut, o));
      male(kurve([[-13, 4], [-20, -18], [-20, -42], [0, -47], [20, -42], [20, -18], [13, 4]], true), haut, { ...o, k: 0 }); strich([[-13, 4], [-20, -18], [-20, -42]], 2); strich([[13, 4], [19, -10]], 2);
      strich([[-12, -26], [0, -31], [13, -36]], 1.4, INK, 0.5); strich([[-2, -8], [6, -20], [16, -27]], 1.4, INK, 0.5); g.fillStyle = '#b8493d'; g.globalAlpha = 0.75; g.fill(kreis(0, -22, 7)); g.globalAlpha = 1;
    } else { // greift einen Stiel, der durch (0,-28) läuft
      male(kurve([[-12, 4], [-19, -14], [-20, -36], [-8, -48], [12, -46], [20, -30], [18, -10], [12, 4]], true), haut, o);
      for (let i = 0; i < 4; i++) band([[19, -42 + i * 10], [4, -45 + i * 10.5], [-11, -40 + i * 10]], [10.5, 11, 9], haut, o);
      band([[-14, -10], [-17, -28], [-4, -50]], [13, 12, 8], haut, o);
    } });
}
const reif = (x, y, w, b, h = 11, f = GOLD) => lage(x, y, w, 1, () => { male(kurve([[-b, -h / 2], [0, -h / 2 + 4], [b, -h / 2], [b, h / 2], [0, h / 2 + 4], [-b, h / 2]], true), f, { b: 6, k: 1.8 }); perlen([[-b + 4, 1], [0, 5], [b - 4, 1]], 2.4, '#f3e8cd'); });
function arm(p, br, haut, { reife = true } = {}) {
  // Ober- und Unterarm als eine Form: erst Kontur, dann Fläche, dann hellere Mitte. Die Schulter läuft weich in den Körper
  const [s, e, h] = p, [bs, be, bh] = br, seg = (a, b, wa, wb) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = -(b[1] - a[1]) / l / 2, ny = (b[0] - a[0]) / l / 2, M = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], wm = (wa + wb) / 2 + 3; const q = new Path2D(); q.moveTo(a[0] + nx * wa, a[1] + ny * wa); q.quadraticCurveTo(M[0] + nx * (2 * wm - (wa + wb) / 2), M[1] + ny * (2 * wm - (wa + wb) / 2), b[0] + nx * wb, b[1] + ny * wb); q.lineTo(b[0] - nx * wb, b[1] - ny * wb); q.quadraticCurveTo(M[0] - nx * (2 * wm - (wa + wb) / 2), M[1] - ny * (2 * wm - (wa + wb) / 2), a[0] - nx * wa, a[1] - ny * wa); q.closePath(); return q; };
  const al = new Path2D(); for (const q of [seg(s, e, bs, be), seg(e, h, be, bh), rund(e[0], e[1], be / 2), rund(s[0], s[1], bs / 2)]) { g.strokeStyle = INK; g.lineWidth = 5.6; g.lineJoin = 'round'; g.stroke(q); al.addPath(q); }
  g.save(); g.fillStyle = misch(haut, '#5a3020', 0.34); g.fill(al); g.clip(al); g.strokeStyle = haut; g.lineCap = g.lineJoin = 'round'; g.filter = 'blur(6px)';
  for (const [a, b, w] of [[s, e, (bs + be) / 2], [e, h, (be + bh) / 2]]) { g.lineWidth = w * 0.66; g.beginPath(); g.moveTo(...a); g.lineTo(...b); g.stroke(); g.stroke(); } g.restore();
  g.save(); g.filter = 'blur(5px)'; g.fillStyle = haut; g.fill(kreis(s[0] + (500 - s[0]) * 0.1, s[1] + 2, bs * 0.4)); g.restore();
  if (reife) { const [a, e, h] = p, w1 = Math.atan2(e[1] - a[1], e[0] - a[0]) - Math.PI / 2, w2 = Math.atan2(h[1] - e[1], h[0] - e[0]) - Math.PI / 2; const m = [a[0] + (e[0] - a[0]) * 0.5, a[1] + (e[1] - a[1]) * 0.5]; reif(m[0], m[1], w1, br[1] * 0.57, 14); juwel(m[0], m[1] + 2, 5, '#2f6f6a'); reif(h[0] - (h[0] - e[0]) * 0.05, h[1] - (h[1] - e[1]) * 0.05, w2, br.at(-1) * 0.62, 11); reif(h[0] - (h[0] - e[0]) * 0.13, h[1] - (h[1] - e[1]) * 0.13, w2, br.at(-1) * 0.64, 9, '#a8322a'); } }

function krone(x, y, s, hoch = 1) { // hohe Mukuta, Fußpunkt auf der Stirn
  lage(x, y, 0, s, () => { const H = hoch;
    for (const m of [-1, 1]) male(kurve([[m * 50, 4, 1], [m * 78, -8], [m * 86, -40], [m * 70, -62, 1], [m * 62, -34], [m * 46, -26, 1]], true), GOLD, { b: 10, k: 2.4 });
    male(kurve(spiegel([[-58, 6, 1], [-60, -20], [-56, -48], [-42, -86 * H], [-24, -122 * H], [-10, -150 * H], [0, -176 * H, 1]], 0), true), GOLD, { b: 24, k: 2.8 });
    for (const [q, b] of [[-48, 55], [-84 * H, 42], [-116 * H, 27]]) { strich([[-b, q], [0, q + 13], [b, q]], 6, GOLD2); strich([[-b, q + 5], [0, q + 18], [b, q + 5]], 1.8, GOLDD); strich([[-b, q - 4], [0, q + 9], [b, q - 4]], 1.8, GOLDD); perlen([[-b + 5, q + 12], [0, q + 24], [b - 5, q + 12]], 3); }
    for (let i = -2; i <= 2; i++) male(kurve([[i * 21, -4 + 9 - Math.abs(i) * 3, 1], [i * 21 - 11, -18 - Math.abs(i) * 3], [i * 21, -46 + Math.abs(i) * 6, 1], [i * 21 + 11, -18 - Math.abs(i) * 3]], true), GOLD2, { b: 6, k: 1.8 });
    juwel(0, -14, 8); juwel(-21, -14, 4.5, '#2f6f6a'); juwel(21, -14, 4.5, '#2f6f6a'); juwel(0, -66 * H, 7, '#2f6f6a'); juwel(0, -100 * H, 5.5);
    male(kurve([[-59, -4], [0, 13], [59, -4], [59, 8], [0, 26], [-59, 8]], true), GOLD, { b: 7, k: 2.2 }); perlen([[-54, 3], [0, 19], [54, 3]], 3.8);
    juwel(0, -182 * H, 6, '#a8322a', 9); });
}
const ohrring = (x, y, s = 1) => { strich([[x, y - 16 * s], [x, y - 4 * s]], 3, GOLD); male(kreis(x, y + 6 * s, 11 * s), GOLD, { b: 5, k: 1.8 }); juwel(x, y + 6 * s, 4 * s); perlen([[x - 9 * s, y + 18 * s], [x, y + 23 * s], [x + 9 * s, y + 18 * s]], 2.6 * s); };
function kette(m, y, b, t, r = 4.4, f, anh) { const p = [[m - b, y], [m - b * 0.62, y + t * 0.68], [m, y + t], [m + b * 0.62, y + t * 0.68], [m + b, y]]; perlen(p, r, f); if (anh) juwel(m, y + t + 12, anh, '#a8322a', anh * 1.35); }
function kragen(m, y, b, t) { male(kurve([[m - b, y, 1], [m - b * 0.6, y + t * 0.4], [m, y + t * 0.56], [m + b * 0.6, y + t * 0.4], [m + b, y, 1], [m + b * 1.12, y + t * 0.3], [m + b * 0.66, y + t * 0.86], [m, y + t * 1.1], [m - b * 0.66, y + t * 0.86], [m - b * 1.12, y + t * 0.3]], true), GOLD, { b: 9, k: 2.2 }); for (const [u, v, c] of [[0, 0.82, '#a8322a'], [-0.45, 0.72, '#2f6f6a'], [0.45, 0.72, '#2f6f6a'], [-0.84, 0.44, '#a8322a'], [0.84, 0.44, '#a8322a']]) juwel(m + b * u, y + t * v, 5, c); perlen([[m - b * 1.12, y + t * 0.36], [m - b * 0.66, y + t * 0.96], [m, y + t * 1.21], [m + b * 0.66, y + t * 0.96], [m + b * 1.12, y + t * 0.36]], 3.4); }

const blatt = (x, y, w, l, b, f = '#d98a92', o = {}) => lage(x, y, w, 1, () => { const v = g.createLinearGradient(0, 0, 0, -l); v.addColorStop(0, '#f4dcc8'); v.addColorStop(0.45, misch(f, '#f4dcc8', 0.45)); v.addColorStop(1, f); male(kurve([[0, 6], [-b * 0.62, -l * 0.22], [-b, -l * 0.52], [-b * 0.62, -l * 0.82], [0, -l, 1], [b * 0.62, -l * 0.82], [b, -l * 0.52], [b * 0.62, -l * 0.22]], true), v, { b: 16, a: 0.36, sch: misch(f, '#7a2438', 0.55), k: 2.4, ink: '#6b2a33', licht: 0, ...o }); g.save(); g.globalAlpha = 0.45; for (const q of [-0.5, -0.25, 0, 0.25, 0.5]) strich([[q * b * 0.5, -l * 0.1], [q * b * 1.25, -l * 0.5], [q * b * 0.5, -l * 0.88]], 1.3, '#a8465a'); g.restore(); });
function lotosthron(x, y, b, f = '#d98a92') {
  for (let i = -5; i <= 5; i++) blatt(x + i * b * 0.13, y + 6, i * 0.23, b * 0.4, b * 0.1, misch(f, '#b85a70', 0.35));
  male(kreis(x, y + 4, b * 0.72, b * 0.13), '#c9a04c', { b: 16, k: 2.4 }); for (let i = 0; i < 26; i++) { const a = (i / 26) * TAU; g.fillStyle = '#8a5a22'; g.fill(kreis(x + Math.cos(a) * b * 0.6, y + 4 + Math.sin(a) * b * 0.1, 3.4)); }
  return () => { // vorderer Blattkranz, nach den Füßen malen
    for (const i of [-4.5, 4.5, -3.5, 3.5, -2.5, 2.5, -1.5, 1.5, -0.5, 0.5]) blatt(x + i * b * 0.17, y + b * 0.12 - Math.abs(i) * 6, Math.PI - i * 0.24 + (i > 0 ? -0.25 : 0.25), b * 0.3, b * 0.13, misch(f, '#c06a7c', 0.3));
    for (const i of [-4, 4, -3, 3, -2, 2, -1, 1, 0]) blatt(x + i * b * 0.21, y + b * 0.3 - Math.abs(i) * b * 0.03, i * 0.21, b * 0.31 + Math.abs(i) * 4, b * 0.135, f);
  };
}
function lotosbluete(x, y, s, w = 0) { lage(x, y, w, s, () => { for (const a of [-1.15, 1.15, -0.78, 0.78, -0.4, 0.4, 0]) blatt(0, 0, a, 58, 15); for (const a of [-0.6, 0.6, -0.2, 0.2]) blatt(0, 6, a, 38, 13, '#e2a0a4'); male(kurve([[-14, 2], [0, -5], [14, 2], [9, 14], [0, 18], [-9, 14]], true), '#7f9560', { b: 6, k: 2 }); }); }
function wolke(x, y, b, h, f = '#e9e6da') {
  const N = [[-0.86, 0.1, 0.2], [0.86, 0.12, 0.2], [-0.6, -0.12, 0.25], [0.62, -0.1, 0.25], [-0.28, -0.2, 0.28], [0.3, -0.2, 0.28], [0, -0.1, 0.3], [-0.45, 0.32, 0.24], [0.46, 0.33, 0.24], [0, 0.42, 0.28], [-0.72, 0.36, 0.17], [0.74, 0.38, 0.17]];
  male(kreis(x, y + h * 0.3, b * 0.86, h * 0.72), f, { b: 40, a: 0.4, sch: '#8fa9b4', k: 0, licht: 0 });
  for (const [u, v, r] of N) { const X = x + u * b, Y = y + v * h * 1.6, R = r * b * 0.86; male(kreis(X, Y, R, R * 0.74), f, { b: R * 0.5, a: 0.45, sch: '#8fa9b4', k: 2.6, ink: '#5d7480', licht: 0 });
    g.beginPath(); for (let i = 0; i <= 40; i++) { const a = -0.4 + (i / 40) * 8.4, q = R * 0.72 * (1 - i / 46); const m = u < 0 ? -1 : 1; g[i ? 'lineTo' : 'moveTo'](X + m * Math.cos(a) * q, Y + Math.sin(a) * q * 0.74); } g.strokeStyle = '#7d98a4'; g.lineWidth = 2.6; g.stroke(); }
}
function falten(l, f = INK, a = 0.4, w = 2.4) { l.forEach((p) => strich(p, w, f, a)); }
const streu = (n, f) => { let s = 7; const r = () => ((s = (s * 16807) % 2147483647) / 2147483647); for (let i = 0; i < n; i++) f(r(), r(), i); };
const fuss = (x, y, m, haut) => { male(kurve([[x - m * 16, y - 20], [x + m * 13, y - 22], [x + m * 26, y - 2], [x + m * 42, y + 14], [x + m * 30, y + 24], [x - m * 8, y + 22], [x - m * 20, y + 8]], true), haut, { b: 10, k: 2.4 }); for (let i = 0; i < 4; i++) strich([[x + m * (40 - i * 8), y + 12 + i * 2], [x + m * (36 - i * 8), y + 20 + i]], 1.4, INK, 0.7); reif(x - m * 2, y - 20, 0, 21, 11); };

// ---------- Shiva ----------
const SH = '#c4cbca';
function shiva() {
  const m = 500; nimbus(m, 330, 205, { innen: '#dfe3cf', aussen: '#b9b98c' });
  wolke(m, 1268, 330, 96);
  // Dreizack in der hinteren rechten Hand (vom Betrachter aus rechts)
  const tx = 752; band([[tx, 1230], [tx, 760], [tx, 300]], [13, 13, 12], '#b08a45', { b: 7 }); for (const y of [420, 640, 900, 1100]) reif(tx, y, 0, 11, 14);
  male(kurve([[tx, 118, 1], [tx + 13, 180], [tx + 7, 292], [tx - 7, 292], [tx - 13, 180]], true), GOLD2, { b: 7 });
  for (const q of [-1, 1]) male(kurve([[tx + q * 5, 292], [tx + q * 38, 278], [tx + q * 54, 232], [tx + q * 48, 146, 1], [tx + q * 74, 226], [tx + q * 56, 296], [tx + q * 12, 316]], true), GOLD2, { b: 8 });
  reif(tx, 312, 0, 18, 18);
  // hintere Arme
  arm([[628, 492], [712, 610], [752, 505]], [58, 48, 32], SH); hand(752, 512, 0, 0.95, SH, 'griff');
  arm([[372, 492], [272, 600], [236, 478]], [58, 48, 32], SH); // Damaru
  lage(232, 408, 0.25, 1, () => { male(kurve([[-34, -46, 1], [0, -52], [34, -46, 1], [7, 0], [34, 46, 1], [0, 52], [-34, 46, 1], [-7, 0]], true), '#8a4a30', { b: 12 }); for (const q of [-1, 1]) male(kreis(0, q * 47, 34, 9), '#e6d6b0', { b: 6, k: 2.2 }); for (const q of [-22, -8, 8, 22]) strich([[q, -42], [q * 0.2, 0], [q, 42]], 1.6, GOLD2); strich([[-7, 0], [-30, 12], [-44, 2]], 2, '#6b3a26'); g.fillStyle = '#6b3a26'; g.fill(kreis(-45, 1, 5)); }); hand(238, 482, 0.12, 0.95, SH, 'griff', -1);
  // Haar hinter den Schultern
  for (const q of [-1, 1]) for (let i = 0; i < 4; i++) band([[m + q * (40 + i * 8), 285], [m + q * (88 + i * 12), 400], [m + q * (104 + i * 17), 505 + i * 10], [m + q * (92 + i * 22), 600 - i * 18]], [30, 28, 22, 7], '#4a3026', { b: 10, k: 2 });
  // Beine
  for (const q of [-1, 1]) { band([[m + q * 52, 860], [m + q * 58, 1010], [m + q * 54, 1110], [m + q * 52, 1240]], [106, 84, 74, 40], SH, { b: 26 }); strich([[m + q * 40, 1045], [m + q * 56, 1058], [m + q * 72, 1044]], 2, INK, 0.4); fuss(m + q * 54, 1254, q, SH); perlen([[m + q * 28, 1200], [m + q * 52, 1208], [m + q * 76, 1200]], 5, '#8a4a30'); }
  // Tigerfell
  male(kurve([[408, 742], [500, 760], [592, 742], [628, 840], [634, 960], [598, 1020, 1], [560, 985], [528, 1050, 1], [496, 992], [452, 1030, 1], [420, 985], [372, 1002, 1], [372, 850]], true), '#cf9a4c', { b: 26, innen: () => { streu(64, (u, v, i) => { const x = 370 + u * 262, y = 760 + v * 270, d = x < 500 ? 1 : -1; g.fillStyle = '#3a2418'; g.fill(kurve([[x, y, 1], [x + d * 15, y + 4], [x + d * (32 + 14 * v), y + 15, 1], [x + d * 15, y + 12]], true)); }); g.fillStyle = '#f0dcb0'; g.globalAlpha = 0.5; g.filter = 'blur(8px)'; g.fill(kreis(500, 1010, 90, 26)); } });
  // Rumpf
  male(kurve(spiegel([[500, 436], [462, 444], [404, 462], [362, 486], [356, 530], [382, 590], [412, 650], [416, 700], [406, 752], [500, 776]]), true), SH, { b: 34, a: 0.42, innen: () => { g.save(); g.filter = 'blur(7px)'; g.strokeStyle = '#6f7c80'; g.lineWidth = 9; g.globalAlpha = 0.5; g.stroke(kurve([[395, 560], [440, 592], [496, 574]])); g.stroke(kurve([[605, 560], [560, 592], [504, 574]])); g.stroke(kurve([[500, 580], [500, 730]])); g.restore(); for (const y of [622, 636, 650]) strich([[448, y], [500, y + 6], [552, y]], 4, '#eef0e6', 0.75); } });
  strich([[422, 582], [446, 591], [470, 586]], 2, INK, 0.45); strich([[578, 582], [554, 591], [530, 586]], 2, INK, 0.45); g.fillStyle = '#6b4a42'; g.fill(kreis(500, 712, 4, 6));
  // Gürtel aus Stoff
  band([[402, 752], [500, 778], [598, 752]], [28, 32, 28], '#a4412f', { b: 9 }); band([[500, 778], [488, 850], [506, 930], [492, 980]], [26, 30, 32, 24], '#a4412f', { b: 11 }); perlen([[410, 744], [500, 768], [590, 744]], 4);
  // Hals frei, damit er sich später blau färben kann
  male(kurve([[464, 386], [536, 386], [534, 424], [560, 452], [500, 474], [440, 452], [466, 424]], true), SH, { b: 14, k: 0 }); strich([[465, 398], [465, 428], [440, 450]], 2.6); strich([[535, 398], [535, 428], [560, 450]], 2.6); strich([[470, 434], [500, 442], [530, 434]], 1.6, INK, 0.4);
  arm([[634, 500], [668, 652], [622, 606]], [62, 54, 34], SH);
  // Rudraksha und Schlange
  kette(m, 474, 92, 120, 7, '#8a4a30'); kette(m, 468, 72, 70, 6, '#9a5a38', 7);
  band([[388, 498], [430, 550], [500, 572], [570, 548], [612, 496], [636, 462], [622, 428], [598, 418]], [12, 21, 25, 25, 23, 21, 19, 15], '#66804a', { b: 9, k: 2.4 }); for (let i = 0; i < 17; i++) { const q = abtasten([[388, 498], [430, 550], [500, 572], [570, 548], [612, 496], [636, 462], [622, 428]], 18)[i + 1]; g.fillStyle = '#d6bd74'; g.fill(kreis(q[0], q[1], 3.6)); }
  male(kurve([[612, 430], [584, 432], [566, 418, 1], [582, 402], [606, 402], [622, 414]], true), '#66804a', { b: 7, k: 2.4 }); g.fillStyle = '#1a0f0c'; g.fill(kreis(590, 412, 3)); strich([[566, 418], [554, 421]], 2, '#a3332a');
  // Kopf, aufgetürmtes Haar
  male(kurve(spiegel([[500, 128], [470, 134], [450, 160], [462, 196], [444, 218], [430, 262], [432, 322], [500, 350]]), true), '#4a3026', { b: 26, innen: () => { for (let i = -6; i <= 6; i++) { strich([[500 + i * 11, 330], [500 + i * 12, 262], [500 + i * 5, 206]], 2.4, '#8a5c40', 0.8); strich([[500 + i * 5, 200], [500 + i * 8, 164], [500 + i * 3, 132]], 2.2, '#8a5c40', 0.8); } } });
  gesicht(m, 330, 1, SH, { drittes: true, lippen: '#9a5a50', tilak: () => { for (const y of [-62, -53, -44]) { strich([[-40, y + 3], [-24, y]], 3.4, '#f4f2e6'); strich([[24, y], [40, y + 3]], 3.4, '#f4f2e6'); } } });
  male(kurve(spiegel([[500, 262], [470, 254], [444, 276], [436, 318, 1], [428, 280], [446, 232], [500, 222]]), true), '#4a3026', { b: 12, k: 2.4 }); perlen([[452, 224], [500, 240], [548, 224]], 6, '#8a4a30'); perlen([[466, 196], [500, 206], [534, 196]], 5.4, '#8a4a30');
  male(kurve([[548, 186, 1], [566, 164], [560, 132, 1], [586, 156], [576, 190], [552, 198]], true), '#f1ead0', { b: 5, k: 2.2 }); // Mondsichel
  for (const q of [-1, 1]) { ohrring(m + q * 68, 366, 0.95); }
  // rechte Schulter als Ansatz des beweglichen Arms, linke vordere Hand segnend
  hand(622, 612, -0.06, 1, SH, 'offen', -1);
}
// Bild t des Arms, der die Schale hebt; Felder zu 420x420, erst mit Gift, dann leer, Ursprung bei (180, 330)
function shivaArm(t, leer) {
  const L = (a, b) => a + (b - a) * t, e = [L(330, 306), L(652, 590)], h = [L(438, 470), L(640, 446)], w = L(1.12, 0.62);
  arm([[368, 500], e, h], [62, 54, 33], SH);
  const sx = h[0] + L(34, 22), sy = h[1] - L(22, 26);
  lage(sx, sy, L(0, 0.5), 1, () => { male(kreis(0, -12, 36, 11), '#3b2a4d', { b: 8, k: 2.4 }); g.save(); g.globalAlpha = 0.9; if (!leer) { male(kurve([[-26, -14], [-16, -30], [2, -26], [12, -38], [26, -22], [28, -12], [0, -6]], true), '#4c3a72', { b: 9, k: 2, ink: '#241a38' }); strich([[-8, -20], [2, -30], [12, -22], [6, -17]], 2.4, '#8f7fc0'); } g.restore();
    male(kurve([[-37, -13, 1], [-28, 14], [0, 26], [28, 14], [37, -13, 1], [0, -2]], true), '#d9cba6', { b: 12, k: 2.6 }); reif(0, -3, 0, 33, 9); });
  lage(h[0], h[1], w, 1, () => { male(kurve([[-13, 5], [-17, -16], [-10, -34], [10, -36], [17, -16], [13, 5]], true), SH, { b: 8, k: 2.2 }); [[-9, 24, -0.1], [0, 28, 0.05], [9, 24, 0.15]].forEach(([u, l, r]) => band([[u, -28], [u + r * l, -28 - l * 0.6], [u + r * l * 2.4, -30 - l]], [11, 10, 7], SH, { b: 6, k: 1.9 })); band([[-13, -10], [-23, -24], [-17, -40]], [13, 12, 8], SH, { b: 6, k: 1.9 }); });
}

// ---------- Lakshmi ----------
const LK = '#e2b78c';
function lakshmi() {
  const m = 500, ROT = '#a8342c'; nimbus(m, 330, 225);
  // Schleier hinter der Gestalt
  for (const q of [-1, 1]) male(kurve([[m + q * 40, 215], [m + q * 118, 300], [m + q * 150, 480], [m + q * 196, 700], [m + q * 262, 930], [m + q * 250, 1130, 1], [m + q * 196, 1060], [m + q * 130, 800], [m + q * 80, 500]], true), '#c98a3c', { b: 24, innen: () => { for (let i = 0; i < 8; i++) strich([[m + q * (60 + i * 8), 300], [m + q * (100 + i * 14), 600], [m + q * (130 + i * 17), 860], [m + q * (150 + i * 14), 1100]], 2, '#7a3a1c', 0.4); } });
  const vorn = lotosthron(m, 1225, 330);
  // hintere Arme mit Lotosblüten
  for (const q of [-1, 1]) { band([[m + q * 262, 505], [m + q * 270, 400], [m + q * 256, 300]], [9, 9, 8], '#7f9560', { b: 5 }); lotosbluete(m + q * 256, 290, 1.25, q * 0.1); arm([[m + q * 112, 496], [m + q * 206, 610], [m + q * 262, 482]], [48, 42, 27], LK); hand(m + q * 262, 488, q * 0.05, 0.88, LK, 'griff', q); }
  // offenes Haar
  for (const q of [-1, 1]) for (let i = 0; i < 3; i++) band([[m + q * 48, 300], [m + q * (92 + i * 6), 420], [m + q * (96 + i * 12), 540], [m + q * (84 + i * 18), 640 - i * 14]], [40, 34, 26, 8], '#2b1b17', { b: 9, k: 1.8 });
  // Rock
  for (const q of [-1, 1]) fuss(m + q * 46, 1218, q, LK);
  male(kurve(spiegel([[500, 716], [430, 722], [396, 790], [372, 900], [346, 1050], [318, 1190, 1], [360, 1214], [420, 1200], [460, 1212], [500, 1202]]), true), ROT, { b: 40, a: 0.5, innen: () => {
    for (let i = -7; i <= 7; i++) strich([[500 + i * 10, 740], [500 + i * 15, 900], [500 + i * 24.5, 1205]], 2.6, '#5a1614', 0.5);
    streu(120, (u, v, i) => { const y = 760 + v * 380, b = 100 + ((y - 760) / 430) * 160, x = 500 + (u - 0.5) * 2 * b; g.fillStyle = GOLD2; g.globalAlpha = 0.85; for (let k = 0; k < 4; k++) g.fill(kreis(x + Math.cos((k * TAU) / 4) * 4, y + Math.sin((k * TAU) / 4) * 4, 2.3)); g.globalAlpha = 1; });
    band([[300, 1160], [380, 1186], [500, 1174], [620, 1186], [700, 1160]], [46, 46, 46, 46, 46], GOLD, { b: 10, k: 2.4 }); for (let i = -7; i <= 7; i++) juwel(500 + i * 25, 1177 + Math.abs(Math.sin(i * 0.7)) * 4, 5, i % 2 ? '#2f6f6a' : ROT); } });
  // Mittelbahn
  male(kurve([[474, 742], [526, 742], [536, 900], [548, 1120], [500, 1160, 1], [452, 1120], [464, 900]], true), GOLD, { b: 14, k: 2.4, innen: () => { for (let y = 780; y < 1130; y += 44) { male(kurve([[500, y - 20, 1], [516, y], [500, y + 20, 1], [484, y]], true), '#7a2a24', { b: 5, k: 1.6 }); g.fillStyle = GOLD2; g.fill(kreis(500, y, 4)); } } });
  // Rumpf und Mieder
  male(kurve(spiegel([[500, 440], [466, 446], [416, 460], [384, 482], [386, 530], [410, 580], [434, 640], [432, 690], [414, 736], [500, 756]]), true), LK, { b: 28, a: 0.4 }); g.fillStyle = '#7a4030'; g.fill(kreis(500, 706, 3.6, 5.5));
  male(kurve(spiegel([[500, 512], [462, 494], [424, 478], [390, 494], [388, 536], [406, 592], [430, 616], [500, 610]]), true), '#8f2a30', { b: 26, innen: () => { g.save(); g.filter = 'blur(8px)'; g.strokeStyle = '#4a1016'; g.lineWidth = 10; g.stroke(kurve([[402, 588], [446, 606], [494, 580]])); g.stroke(kurve([[598, 588], [554, 606], [506, 580]])); g.restore(); } }); band([[408, 600], [500, 618], [592, 600]], [13, 14, 13], GOLD, { b: 5, k: 2 });
  // Gürtel
  band([[414, 734], [500, 760], [586, 734]], [24, 28, 24], GOLD, { b: 8 }); juwel(500, 760, 9); for (const x of [446, 554]) juwel(x, 748, 6, '#2f6f6a'); for (let i = -4; i <= 4; i++) if (i) perlen([[500 + i * 18, 772 - Math.abs(i) * 4], [500 + i * 19, 800 - Math.abs(i) * 3]], 3);
  arm([[394, 500], [346, 664], [392, 596]], [50, 44, 28], LK);
  arm([[606, 500], [652, 654], [640, 760]], [50, 44, 28], LK);
  // Hals und Schmuck
  male(kurve([[472, 386], [528, 386], [526, 426], [548, 450], [500, 468], [452, 450], [474, 426]], true), LK, { b: 12, k: 0 }); strich([[473, 398], [473, 428], [450, 450]], 2.4); strich([[527, 398], [527, 428], [550, 450]], 2.4); for (const y of [418, 430]) strich([[478, y], [500, y + 5], [522, y]], 1.4, INK, 0.4);
  kragen(m, 452, 56, 44); kette(m, 470, 74, 100, 4, '#f3e8cd', 8); 
  // Schleierbahn über die Schulter
  band([[402, 474], [452, 560], [540, 650], [592, 730]], [30, 34, 34, 26], '#c98a3c', { b: 11 }); strich([[396, 484], [444, 568], [532, 660], [582, 736]], 3, GOLD2);
  // Kopf
  male(kurve(spiegel([[500, 226], [452, 236], [424, 280], [422, 350], [436, 392], [500, 380]]), true), '#2b1b17', { b: 18 });
  gesicht(m, 330, 0.98, LK, { frau: true, lippen: '#a83a36', tilak: () => { g.fillStyle = '#a3222a'; g.fill(kreis(0, -42, 5.5)); g.fillStyle = GOLD; g.fill(kreis(0, -54, 2.6)); } });
  male(kurve(spiegel([[500, 254, 1], [470, 262], [446, 288], [438, 330, 1], [430, 290], [452, 238], [500, 232]]), true), '#2b1b17', { b: 8, k: 2 }); perlen([[446, 300], [464, 270], [500, 256], [536, 270], [554, 300]], 3.6); juwel(500, 266, 5.5);
  strich([[521, 358], [540, 352], [556, 334]], 1.6, GOLD); g.strokeStyle = GOLD; g.lineWidth = 2.6; g.stroke(kreis(488, 367, 6));
  krone(m, 250, 0.9, 0.95); for (const q of [-1, 1]) ohrring(m + q * 66, 368, 1.05);
  // vordere Hände: Schutz und Gabe
  hand(392, 602, 0.06, 0.95, LK, 'offen');
  hand(640, 756, Math.PI - 0.12, 0.95, LK, 'offen', -1);
  streu(9, (u, v, i) => { const x = 628 + u * 30, y = 830 + i * 34; male(kreis(x, y, 10, 9), GOLD2, { b: 4, k: 1.8 }); g.strokeStyle = GOLDD; g.lineWidth = 1.2; g.stroke(kreis(x, y, 5, 4.5)); });
  vorn();
}

// ---------- Dhanvantari ----------
const DH = '#9db4bd';
function dhanvantari() {
  const m = 500, GELB = '#d8a740'; nimbus(m, 330, 235, { innen: '#f6e29a', aussen: '#e0b04a' });
  // wehender Schal
  for (const q of [-1, 1]) band([[m + q * 120, 500], [m + q * 214, 640], [m + q * 196, 820], [m + q * 268, 980], [m + q * 236, 1090]], [40, 52, 46, 50, 16], '#5f8468', { b: 16 });
  const vorn = lotosthron(m, 1225, 330, '#e0b0a0');
  // hintere Arme: Muschel und Heilkräuter
  arm([[388, 496], [286, 610], [246, 486]], [56, 48, 31], DH); 
  lage(240, 418, -0.2, 1.1, () => { male(kurve([[0, -52, 1], [20, -34], [32, -8], [22, 20], [4, 46, 1], [-14, 24], [-26, -4], [-16, -32]], true), '#f1e8d2', { b: 14 }); for (const y of [-34, -20, -6]) strich([[-22, y + 6], [0, y - 4], [26, y + 8]], 2, '#a88a62'); strich([[8, -4], [2, 18], [4, 42]], 3, '#c98f78'); }); hand(246, 492, 0.05, 0.93, DH, 'griff', -1);
  arm([[612, 496], [714, 610], [754, 486]], [56, 48, 31], DH);
  for (let i = -3; i <= 3; i++) { band([[754, 470], [754 + i * 8, 420], [754 + i * 17, 372 + Math.abs(i) * 8]], [5, 4, 3], '#4f6b3c', { b: 3, k: 1.5 }); for (let k = 0; k < 4; k++) for (const q of [-1, 1]) lage(754 + i * (6 + k * 3.6), 432 - k * 17 + Math.abs(i) * 2, i * 0.18 + q * 0.8, 1, () => male(kurve([[0, 0, 1], [-6, -11], [0, -25, 1], [6, -11]], true), i % 2 ? '#7f9b56' : '#5f8348', { b: 4, k: 1.4 })); } hand(754, 492, -0.05, 0.93, DH, 'griff');
  // Haar
  for (const q of [-1, 1]) for (let i = 0; i < 3; i++) band([[m + q * 48, 300], [m + q * (90 + i * 7), 410], [m + q * (106 + i * 13), 500], [m + q * (100 + i * 14), 566 - i * 12]], [38, 32, 26, 8], '#2b1b17', { b: 9, k: 1.8 });
  for (const q of [-1, 1]) { band([[m + q * 50, 1080], [m + q * 50, 1160], [m + q * 48, 1210]], [64, 52, 38], DH, { b: 18 }); fuss(m + q * 50, 1222, q, DH); }
  // Dhoti: zwei Beinbahnen und Mittelfall
  for (const q of [-1, 1]) male(kurve([[m, 752], [m + q * 96, 742], [m + q * 124, 830], [m + q * 126, 960], [m + q * 104, 1090], [m + q * 84, 1158, 1], [m + q * 40, 1172], [m + q * 8, 1140, 1], [m, 960]], true), GELB, { b: 34, innen: () => { for (let i = 0; i < 9; i++) strich([[m + q * 10, 790 + i * 42], [m + q * 62, 830 + i * 42], [m + q * 124, 806 + i * 44]], 2.6, '#8a5a1c', 0.55); band([[m + q * 4, 1130], [m + q * 44, 1158], [m + q * 100, 1134]], [26, 28, 26], '#9c3a2c', { b: 7, k: 2 }); perlen([[m + q * 8, 1132], [m + q * 44, 1158], [m + q * 94, 1136]], 3.4, GOLD2); } });
  male(kurve([[466, 772], [534, 772], [546, 900], [540, 1040], [524, 1118, 1], [508, 1080], [490, 1130, 1], [474, 1080], [458, 1108, 1], [456, 900]], true), '#e6c060', { b: 18, innen: () => { for (let i = -3; i <= 3; i++) strich([[500 + i * 8, 780], [500 + i * 12, 940], [500 + i * 10, 1110]], 2.4, '#8a5a1c', 0.6); } });
  // Rumpf
  male(kurve(spiegel([[500, 438], [462, 445], [404, 462], [368, 486], [364, 530], [388, 592], [414, 650], [418, 700], [404, 754], [500, 780]]), true), DH, { b: 32, a: 0.42, innen: () => { g.save(); g.filter = 'blur(7px)'; g.strokeStyle = '#546f7c'; g.lineWidth = 9; g.globalAlpha = 0.5; g.stroke(kurve([[398, 562], [442, 592], [496, 574]])); g.stroke(kurve([[602, 562], [558, 592], [504, 574]])); g.restore(); } });
  band([[402, 752], [500, 780], [598, 752]], [32, 36, 32], '#9c3a2c', { b: 10 }); band([[404, 744], [500, 770], [596, 744]], [13, 14, 13], GOLD, { b: 5, k: 2 }); juwel(500, 776, 11);
  male(kurve([[466, 386], [534, 386], [532, 424], [558, 450], [500, 472], [442, 450], [468, 424]], true), DH, { b: 14, k: 0 }); strich([[467, 398], [467, 428], [442, 450]], 2.6); strich([[533, 398], [533, 428], [558, 450]], 2.6);
  kragen(m, 452, 64, 46); 
  { const kr = [[404, 476], [396, 600], [430, 760], [500, 850], [570, 760], [604, 600], [596, 476]]; const q = abtasten(kr, 44); q.forEach(([x, y], i) => { male(kreis(x, y, 10.5), i % 4 ? '#ede2c4' : '#c06a50', { b: 5, k: 1.7 }); g.fillStyle = '#b98a40'; g.fill(kreis(x, y, 3)); }); }
  // Kopf
  male(kurve(spiegel([[500, 226], [450, 238], [424, 282], [426, 350], [440, 384], [500, 380]]), true), '#2b1b17', { b: 18 });
  gesicht(m, 330, 1, DH, { lippen: '#9c4f48', tilak: () => { strich([[-7, -62], [-5, -38], [0, -32], [5, -38], [7, -62]], 3.4, '#f1e2b0'); strich([[0, -60], [0, -40]], 3.4, '#a3322a'); } });
  male(kurve(spiegel([[500, 256], [468, 260], [444, 286], [437, 324, 1], [428, 288], [450, 236], [500, 230]]), true), '#2b1b17', { b: 8, k: 2 });
  krone(m, 254, 1, 1.02); for (const q of [-1, 1]) ohrring(m + q * 68, 368, 1.1);
  // Krug mit Amrita, von beiden Händen gehalten
  for (const q of [-1, 1]) arm([[m + q * 134, 502], [m + q * 176, 672], [m + q * 84, 690]], [60, 52, 34], DH);
  // Schal über den Schultern
  for (const q of [-1, 1]) band([[m + q * 66, 450], [m + q * 116, 474], [m + q * 146, 530]], [22, 38, 40], '#5f8468', { b: 11 });
  g.save(); g.filter = 'blur(26px)'; g.globalAlpha = 0.85; g.fillStyle = '#ffeaa0'; g.fill(kreis(500, 636, 104, 112)); g.restore();
  male(kurve(spiegel([[500, 566], [470, 566], [462, 580], [474, 596], [470, 612], [434, 634], [424, 672], [440, 710], [474, 732], [472, 746], [500, 748]]), true), '#dcae4c', { b: 26, k: 3.2, innen: () => { g.save(); g.filter = 'blur(8px)'; g.fillStyle = '#fff3c4'; g.globalAlpha = 0.9; g.fill(kreis(470, 656, 12, 26)); g.restore(); band([[418, 662], [500, 680], [582, 662]], [22, 24, 22], '#a5532c', { b: 6, k: 2 }); for (let i = -4; i <= 4; i++) juwel(500 + i * 18, 678 - Math.abs(i) * 2.6, 4, i % 2 ? '#2f6f6a' : '#a8322a'); for (let i = -5; i <= 5; i++) strich([[500 + i * 7, 736], [500 + i * 14, 700]], 2, GOLDD, 0.7); } });
  male(kreis(500, 566, 34, 9), '#fff2b8', { b: 6, k: 2.6 }); for (const a of [-1.0, 1.0, -0.6, 0.6, -0.2, 0.2]) lage(500 + a * 18, 564, a, 1, () => male(kurve([[0, 4, 1], [-11, -20], [0, -50, 1], [11, -20]], true), '#7f9b56', { b: 6, k: 1.8 })); male(kreis(500, 532, 21, 22), '#c98a4a', { b: 10 }); male(kurve([[486, 516], [500, 494, 1], [514, 516]], true), '#c98a4a', { b: 5 });
  for (const q of [-1, 1]) lage(m + q * 84, 692, -q * 1.25, 1.02, () => { g.scale(q, 1); const o = { b: 7, k: 2 }; male(kurve([[-13, 6], [-19, -14], [-14, -36], [8, -40], [18, -20], [13, 6]], true), DH, o); for (let i = 0; i < 4; i++) band([[-12 + i * 9, -30], [-8 + i * 9, -48], [2 + i * 8, -62 + Math.abs(i - 1.5) * 4]], [11, 10, 7], DH, o); band([[-14, -14], [-27, -30], [-24, -48]], [13, 12, 8], DH, o); });
  vorn();
}

// ---------- Airavata ----------
function airavata() {
  const W = '#ece6d8', S = { sch: '#8d8c92', a: 0.55 }, ROT = '#a5382c';
  wolke(690, 1050, 560, 110);
  // Schwanz
  band([[1168, 470], [1216, 580], [1206, 720], [1226, 800]], [30, 20, 14, 12], W, S); male(kurve([[1218, 790], [1200, 850], [1214, 892, 1], [1230, 860], [1250, 884, 1], [1244, 830], [1234, 788]], true), '#5a4438', { b: 8 }); reif(1212, 770, 0.1, 14, 14);
  // hintere Beine
  const bein = (x, y, d, o) => { male(kurve([[x - 74, y], [x + 74, y], [x + 62 + d, y + 170], [x + 56 + d, y + 300], [x + 66 + d, y + 372], [x - 58 + d, y + 372], [x - 54 + d, y + 300], [x - 60 + d, y + 170]], true), o, { b: 38, ...S }); for (const k of [-38, -12, 14, 40]) male(kurve([[x + d + k - 11, y + 372, 1], [x + d + k - 9, y + 354], [x + d + k + 9, y + 354], [x + d + k + 11, y + 372, 1]], true), '#cdb98e', { b: 5, k: 2 }); reif(x + d + 2, y + 306, 0, 58, 20); perlen([[x + d - 54, y + 326], [x + d, y + 338], [x + d + 56, y + 326]], 6, GOLD2); };
  const W2 = '#cfcac2'; bein(1000, 660, 20, W2); bein(566, 660, -30, W2);
  // Rumpf
  male(kurve([[470, 420], [560, 340], [700, 300], [860, 292], [1010, 316], [1130, 380], [1190, 480], [1194, 610], [1150, 720], [1040, 762], [880, 776], [720, 780], [580, 760], [480, 690], [440, 560]], true), W, { b: 70, ...S });
  bein(1080, 640, 0, W); bein(640, 650, 0, W); g.save(); g.filter = 'blur(10px)'; g.fillStyle = W; g.fill(kreis(1080, 640, 78, 60)); g.fill(kreis(640, 650, 78, 56)); g.restore();
  strich([[1006, 600], [1010, 680], [1022, 760]], 2.6, '#6d6a70', 0.6); strich([[716, 650], [712, 720], [704, 780]], 2.6, '#6d6a70', 0.6);
  // Prunkdecke
  const decke = kurve([[664, 296, 1], [800, 280], [940, 286], [1006, 304, 1], [1030, 480], [1036, 690, 1], [850, 716], [676, 700, 1], [664, 500]], true);
  male(decke, ROT, { b: 34, k: 3.4, innen: () => {
    for (const [w, f] of [[92, GOLD], [66, '#2f5f5c'], [34, GOLD], [20, ROT]]) { g.strokeStyle = f; g.lineWidth = w; g.stroke(decke); } g.strokeStyle = GOLDD; g.lineWidth = 2; 
    lage(850, 490, 0, 1, () => { for (let i = 0; i < 12; i++) lage(0, 0, (i * TAU) / 12, 1, () => male(kurve([[0, -26, 1], [-18, -60], [0, -104, 1], [18, -60]], true), i % 2 ? GOLD : '#d9b98a', { b: 8, k: 2 })); male(kreis(0, 0, 36), '#2f5f5c', { b: 10 }); for (let i = 0; i < 8; i++) lage(0, 0, (i * TAU) / 8, 1, () => male(kreis(0, -20, 6, 12), GOLD2, { b: 4, k: 1.4 })); juwel(0, 0, 9); });
    for (const [x, y] of [[745, 372], [955, 372], [745, 612], [955, 612]]) for (let i = 0; i < 6; i++) lage(x, y, (i * TAU) / 6, 1, () => male(kreis(0, -16, 7, 15), GOLD, { b: 5, k: 1.5 })); } });
  { const q = abtasten([[676, 702], [850, 718], [1036, 692]], 22); q.forEach(([x, y]) => { strich([[x, y], [x, y + 16]], 2.4, GOLDD); male(kurve([[x - 8, y + 16], [x, y + 11], [x + 8, y + 16], [x + 10, y + 32], [x - 10, y + 32]], true), GOLD2, { b: 5, k: 1.7 }); }); }
  { const q = []; for (let y = 330; y < 690; y += 25) q.push([687 - (y > 420 ? 3 : 0), y], [1012 + (y - 330) * 0.03, y]); q.forEach(([x, y], i) => { g.fillStyle = '#f1e6ca'; g.fill(kreis(x, y, 5)); g.strokeStyle = INK; g.lineWidth = 1.3; g.stroke(kreis(x, y, 5)); }); }
  // Sattelkissen und kleiner Prunksitz
  band([[690, 292], [840, 268], [990, 296]], [40, 48, 40], '#2f5f5c', { b: 14 }); perlen([[684, 306], [840, 288], [996, 310]], 6);
  // hinteres Ohr, ferne Stoßzähne
  for (const [a, l] of [[0, 1], [1, 0.8]]) band([[300, 540 + a * 34], [226, 600 + a * 44], [140, 594 + a * 52], [92 + a * 24, 532 + a * 62]], [36 * l, 32 * l, 24 * l, 5], '#e2d2aa', { b: 10 });
  // Rüssel, erhoben mit Lotos
  const R = [[330, 520], [262, 640], [216, 780], [150, 850], [76, 800], [70, 700], [120, 652]];
  band(R, [168, 132, 98, 76, 62, 50, 38], W, { b: 40, ...S }); abtasten(R, 26).forEach((p, i, q) => { if (i < 3 || i > 25) return; const a = q[i - 1], l = Math.hypot(p[0] - a[0], p[1] - a[1]), nx = -(p[1] - a[1]) / l, ny = (p[0] - a[0]) / l, w = 58 - i * 1.7; strich([[p[0] + nx * w * 0.85, p[1] + ny * w * 0.85], [p[0] + nx * w * 0.4 + ny * 5, p[1] + ny * w * 0.4 - nx * 5], [p[0], p[1]]], 2, '#77747a', 0.6); });
  band([[126, 650], [146, 590], [140, 520]], [9, 9, 8], '#7f9560', { b: 5 }); lotosbluete(140, 510, 1.35, -0.05);
  // Kopf
  male(kurve([[300, 330], [350, 262], [420, 246], [474, 280], [540, 300], [580, 380], [570, 500], [520, 600], [440, 650], [370, 640], [310, 590], [262, 520], [264, 420]], true), W, { b: 50, ...S }); g.save(); g.filter = 'blur(12px)'; g.fillStyle = W; g.fill(kreis(312, 560, 40, 46)); g.restore();
  strich([[352, 640], [376, 660], [420, 654]], 3);
  // nahe Stoßzähne
  for (const [a, l] of [[1, 0.82], [0, 1]]) { band([[352, 574 + a * 40], [270, 654 + a * 40], [176, 660 + a * 46], [112 + a * 22, 590 + a * 58]], [44 * l, 40 * l, 28 * l, 5], '#f3e8c8', { b: 14, sch: '#a88a56' }); reif(318, 610 + a * 38, -0.72, 22 * l, 18); }
  // Ohr
  male(kurve([[470, 352], [540, 330], [620, 372], [652, 470], [632, 580], [570, 662], [520, 640], [496, 560], [462, 500], [448, 420]], true), W, { b: 40, ...S, innen: () => { g.save(); g.filter = 'blur(14px)'; g.fillStyle = '#d3a08e'; g.globalAlpha = 0.6; g.fill(kreis(556, 500, 46, 100)); g.restore(); falten([[[500, 400], [548, 470], [560, 580]], [[520, 380], [590, 450], [604, 560]], [[490, 430], [520, 510], [534, 610]]], '#77747a', 0.5); } }); reif(566, 640, 0.5, 26, 18); perlen([[548, 660], [556, 700], [560, 730]], 7, GOLD2);
  // Kopfschmuck: rotes Stirntuch mit Gold, Perlennetz
  male(kurve([[318, 312, 1], [360, 258], [420, 242], [476, 276, 1], [452, 350], [410, 412], [352, 440, 1], [320, 390]], true), ROT, { b: 18, innen: () => { for (let i = 0; i < 6; i++) for (let k = 0; k < 6; k++) { g.fillStyle = GOLD2; g.fill(kreis(325 + i * 30 + (k % 2) * 14, 262 + k * 32, 4)); } } }); band([[320, 316], [322, 392], [352, 440], [410, 412], [454, 350], [478, 278]], [15, 16, 17, 16, 16, 14], GOLD, { b: 6, k: 2.2 }); juwel(382, 340, 16, '#2f6f6a'); juwel(352, 442, 11); perlen([[324, 398], [334, 424], [352, 440], [382, 434], [412, 412]], 4.5);
  // Auge
  g.save(); g.translate(-14, 40);
  const au = kurve([[318, 470, 1], [340, 454], [366, 456], [388, 474, 1], [364, 484], [338, 484]], true); g.fillStyle = '#f4ead4'; g.fill(au); g.save(); g.clip(au); g.fillStyle = '#4a2a18'; g.fill(kreis(351, 469, 12)); g.fillStyle = '#1a0f0c'; g.fill(kreis(351, 469, 7)); g.fillStyle = '#fff'; g.fill(kreis(347, 465, 2.4)); g.restore(); strich([[312, 472], [340, 452], [366, 453], [396, 478]], 4.6, '#241813'); strich([[322, 476], [340, 486], [364, 486], [388, 476]], 2.2); strich([[316, 448], [346, 434], [382, 442]], 2.2, INK, 0.5); strich([[326, 494], [348, 500], [374, 496]], 1.8, INK, 0.45);
  g.restore();
  male(kurve([[352, 262], [386, 214], [404, 150, 1], [430, 208], [462, 262], [408, 246]], true), GOLD, { b: 14 }); juwel(406, 222, 9); juwel(404, 146, 6, '#a8322a', 9);
  // Halsketten
  perlen([[560, 330], [610, 440], [636, 560], [600, 690], [520, 720]], 8, GOLD2); perlen([[584, 326], [640, 430], [668, 560], [640, 700], [560, 746]], 7); male(kurve([[520, 712], [556, 716], [566, 764], [510, 762]], true), GOLD, { b: 12 }); g.fillStyle = GOLDD; g.fill(kreis(538, 772, 8));
}

window.malen = (name, t) => {
  const M = { shiva: [1000, 1400, shiva], lakshmi: [1000, 1400, lakshmi], dhanvantari: [1000, 1400, dhanvantari], airavata: [1300, 1200, airavata] };
  const c = document.createElement('canvas');
  if (name === 'shiva-arm') { const n = 24; c.width = 420 * 4; c.height = 420 * 6; g = c.getContext('2d'); for (let i = 0; i < n; i++) { g.save(); const x = (i % 4) * 420, y = Math.floor(i / 4) * 420; g.beginPath(); g.rect(x, y, 420, 420); g.clip(); g.translate(x - 180, y - 330); shivaArm((i % 12) / 11, i > 11); g.restore(); } }
  else { const [w, h, f] = M[name]; c.width = w; c.height = h; g = c.getContext('2d'); f(); }
  return c.toDataURL('image/png');
};
