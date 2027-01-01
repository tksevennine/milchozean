// Handys und Tablets haben für eine Webseite nur wenige hundert Megabyte Speicher. Wird es mehr, beendet das System die Seite ohne Warnung.
// LEICHT: Netze und Bilder kleiner ablegen, die fünf fernen Szenen erst beim Hingehen bauen. Am Rechner bleibt alles wie gehabt.
// Zum Prüfen erzwingen ?leicht und ?voll die eine oder andere Fassung.
import * as THREE from 'three';

const mobil = () => matchMedia('(hover: none) and (pointer: coarse)').matches || /iPhone|iPad|iPod|Android/.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
export const LEICHT = /[?&]leicht\b/.test(location.search) || (!/[?&]voll\b/.test(location.search) && mobil());

// Sobald die Grafikkarte die Daten hat, braucht der Arbeitsspeicher sie nicht mehr
function freigeben() { this.array = new this.array.constructor(0); }

// Farbe und Richtungen als Bytes statt Gleitkommazahlen, gleiche Ecken nur einmal: etwa ein Fünftel des Speichers
export function schlank(g) {
  const P = g.attributes.position; if (!LEICHT || g.userData.schlank || !P || !(P.array instanceof Float32Array) || g.morphAttributes.position) return g;
  g.userData.schlank = true; if (!g.boundingSphere) g.computeBoundingSphere();
  const n = P.count, eigen = Object.entries(g.attributes).filter(([, a]) => !a.isInstancedBufferAttribute && !a.isInterleavedBufferAttribute); if (eigen.some(([, a]) => a.count !== n || a.usage !== THREE.StaticDrawUsage)) return g;
  const neu = eigen.map(([name, a]) => {
    const q = a.array; if (!(q instanceof Float32Array) || a.itemSize !== 3 || name === 'position') return [name, q, a.itemSize, a.normalized];
    let lo = 0, hi = 0, bunt = true; for (let i = 0; i < q.length; i++) { const v = q[i]; if (v < lo) lo = v; if (v > hi) hi = v; if (bunt && Math.abs(v * 255 - Math.round(v * 255)) > 0.01) bunt = false; }
    const richtung = (name === 'normal' || name === 'aKontur') && lo >= -1.001 && hi <= 1.001; if (!richtung && (name !== 'color' || lo < 0 || hi > 1)) return [name, q, 3, a.normalized];
    const z = richtung ? new Int8Array(n * 4) : new (bunt ? Uint8Array : Uint16Array)(n * 4), k = richtung ? 127 : bunt ? 255 : 65535;
    for (let i = 0; i < n; i++) for (let j = 0; j < 3; j++) z[i * 4 + j] = Math.round(Math.max(-1, Math.min(1, q[i * 3 + j])) * k);
    return [name, z, 4, true];
  });
  // gleiche Ecken zusammenlegen: Streutabelle über die Bitmuster aller Werte
  const worte = neu.map(([, a, s]) => [new Uint32Array(a.buffer, a.byteOffset, a.byteLength >> 2), (s * a.BYTES_PER_ELEMENT) >> 2]);
  let gr = 1; while (gr < n * 2) gr *= 2; const tafel = new Int32Array(gr).fill(-1), wohin = new Uint32Array(n), erste = new Uint32Array(n); let m = 0;
  for (let i = 0; i < n; i++) {
    let h = 17; for (const [w, s] of worte) for (let j = 0; j < s; j++) { h = Math.imul(h ^ w[i * s + j], 0x9e3779b1); h ^= h >>> 15; }
    for (h &= gr - 1; ; h = (h + 1) & (gr - 1)) {
      const e = tafel[h]; if (e < 0) { tafel[h] = m; erste[m] = i; wohin[i] = m++; break; }
      let gleich = true; const o = erste[e]; for (const [w, s] of worte) { for (let j = 0; gleich && j < s; j++) if (w[i * s + j] !== w[o * s + j]) gleich = false; if (!gleich) break; }
      if (gleich) { wohin[i] = e; break; }
    }
  }
  for (const [name, a, s, norm] of neu) { const z = new a.constructor(m * s); for (let i = 0; i < m; i++) for (let j = 0; j < s; j++) z[i * s + j] = a[erste[i] * s + j]; g.setAttribute(name, new THREE.BufferAttribute(z, s, norm).onUpload(freigeben)); }
  const alt = g.index, l = alt ? alt.count : n, idx = new (m > 65535 ? Uint32Array : Uint16Array)(l); for (let i = 0; i < l; i++) idx[i] = wohin[alt ? alt.array[i] : i];
  g.setIndex(new THREE.BufferAttribute(idx, 1).onUpload(freigeben)); return g;
}

// Gemalte und geladene Bilder nach dem Hochladen loslassen
function bildLos(t) { const b = t.source.data; if (!b || !(b instanceof HTMLCanvasElement || b instanceof HTMLImageElement)) return; t.source.data = { width: b.width, height: b.height }; if (b instanceof HTMLCanvasElement) b.width = b.height = 0; }

// Töne mit halber Abtastrate entpacken: halb so viel Speicher, auf Handylautsprechern nicht zu hören
export function entpacke(ctx, roh) {
  const K = LEICHT && window.OfflineAudioContext; if (!K) return ctx.decodeAudioData(roh);
  return new K(1, 1, 24000).decodeAudioData(roh);
}

const texturenVon = (m) => Object.values(m.uniforms ?? {}).map((u) => u?.value).filter((t) => t?.isTexture);
export function erleichtere(wurzel) {
  if (LEICHT) wurzel.traverse((o) => { if (!o.isMesh) return; schlank(o.geometry); for (const t of texturenVon(o.material)) if (!t.isRenderTargetTexture) t.onUpdate = bildLos; });
}
// Alles freigeben, was nicht auch die bleibende Welt benutzt
export function raeumeAb(wurzeln, bleibt) {
  const halt = new Set(); for (const w of bleibt) w.traverse((o) => { if (o.isMesh) { halt.add(o.geometry).add(o.material); texturenVon(o.material).forEach((t) => halt.add(t)); } });
  for (const w of wurzeln) w.traverse((o) => {
    if (!o.isMesh) return; if (!halt.has(o.geometry)) o.geometry.dispose(); if (o.isInstancedMesh) o.dispose();
    for (const t of texturenVon(o.material)) if (!halt.has(t)) (t.renderTarget ?? t).dispose(); if (!halt.has(o.material)) o.material.dispose();
  });
}
