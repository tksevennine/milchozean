// Klänge: Schleifen (Naturklänge, Tanpura), Musikphrasen, einzelne Ereignisse. Was wann klingt, steht in klangbild.js.
// Alle Dateien baut scripts/klaenge-bauen.py. Spricht der Erzähler, treten Musik und Umgebung zurück.
import { LEICHT, entpacke } from './geraet.js';
import LISTE from '../klaenge/klaenge.json';
const DATEIEN = import.meta.glob('../klaenge/*.mp3', { eager: true, query: '?url', import: 'default' });
const RAND = 0.2; // so viel Wiederholung steht in jeder Schleifendatei vorn und hinten
const EINZELN = new Set(['tanz', 'heertrommeln', 'schimmer', 'dunkel']); // schon stereo, nur einmal abspielen
const aus = () => { try { return localStorage.getItem('klang') === 'aus'; } catch { return false; } };
const zufall = ([a, b]) => a + Math.random() * (b - a);

class Klang {
  constructor() { Object.assign(this, { an: !aus() && !/[?&]stumm\b/.test(location.search), puffer: new Map(), schleifen: new Map(), streu: new Map(), phrase: null, pause: 2.5, letzte: null, uhr: 0, laden: Promise.resolve(), ort: null, protokoll: [] }); }
  wecke(ctx) {
    if (this.ctx || !ctx) return; this.ctx = ctx; const g = (v, ziel) => { const k = ctx.createGain(); k.gain.value = v; k.connect(ziel); return k; };
    this.haupt = g(this.an ? 1 : 0, ctx.destination); this.natur = g(1, this.haupt); this.musik = g(1, this.haupt); this.einzel = g(1, this.haupt); this.leise = false;
  }
  // Nacheinander entpacken, damit beim Betreten einer Szene nichts ruckelt
  hole(name) {
    if (!LISTE[name]) { console.warn('Klang fehlt', name); return Promise.resolve(null); }
    let p = this.puffer.get(name); if (p) { p.zuletzt = this.ctx.currentTime; return p; }
    p = this.laden = this.laden.then(async () => {
      const url = DATEIEN[`../klaenge/${name}.mp3`]; let roh;
      if (url.startsWith('data:')) roh = Uint8Array.from(atob(url.slice(url.indexOf(',') + 1)), (c) => c.charCodeAt(0)).buffer; else roh = await (await fetch(url)).arrayBuffer();
      return (p.da = await entpacke(this.ctx, roh));
    }).catch((e) => { console.warn('Klang nicht abspielbar', name, e); return null; });
    p.zuletzt = this.ctx.currentTime; this.puffer.set(name, p); return p;
  }
  beginne(name, tempo) { // Zwei versetzte Spuren links und rechts machen aus einer Mono-Aufnahme einen Raum
    const s = { name, g: this.ctx.createGain(), q: [], wert: 0, stumm: 0 }; s.g.gain.value = 0; s.g.connect(name.startsWith('tanpura') ? this.musik : this.natur); this.schleifen.set(name, s);
    this.hole(name).then((b) => {
      if (!b || this.schleifen.get(name) !== s) return; const L = LISTE[name].dauer, start = Math.random() * L;
      for (const [pan, versatz] of EINZELN.has(name) ? [[0, 0]] : [[-0.7, 0], [0.7, name.startsWith('tanpura') ? 0.27 : 0.5]]) {
        const q = this.ctx.createBufferSource(); q.buffer = b; q.loop = true; q.loopStart = RAND; q.loopEnd = RAND + L; q.playbackRate.value = tempo;
        let ziel = s.g; if (pan && this.ctx.createStereoPanner) { const p = this.ctx.createStereoPanner(); p.pan.value = pan; p.connect(s.g); ziel = p; }
        const k = this.ctx.createGain(); k.gain.value = pan ? 0.75 : 1; q.connect(k).connect(ziel); q.start(0, RAND + (EINZELN.has(name) ? 0 : (start + versatz * L) % L)); s.q.push(q);
      }
    });
    return s;
  }
  // Ein Klang, der einmal erklingt. tempo ändert Tonhöhe und Länge, seite geht von -1 bis 1
  spiele(name, laut, { tempo = 1, seite = 0, ziel = this.einzel } = {}) {
    if (!this.an || laut < 0.005) return null; const s = { name, aus: false }, angefragt = this.ctx.currentTime; this.protokoll.push([name, +this.ctx.currentTime.toFixed(2), laut]); if (this.protokoll.length > 200) this.protokoll.shift();
    this.hole(name).then((b) => {
      if (!b || s.aus || !this.an || (ziel === this.einzel && this.ctx.currentTime - angefragt > 1.2)) return; // zu spät geladen: lieber weglassen
      const q = this.ctx.createBufferSource(), g = this.ctx.createGain(); q.buffer = b; q.playbackRate.value = tempo; g.gain.value = laut; let ende = g;
      if (seite && this.ctx.createStereoPanner) { ende = this.ctx.createStereoPanner(); ende.pan.value = seite; g.connect(ende); } q.connect(g); ende.connect(ziel); q.start(); Object.assign(s, { q, g });
      q.onended = () => { s.fertig = true; ende.disconnect(); };
    });
    return s;
  }
  verklinge(s, sek) { if (!s) return; s.aus = true; if (!s.q || s.fertig) return; const t = this.ctx.currentTime; s.g.gain.setTargetAtTime(0, t, sek / 3); s.q.stop(t + sek * 1.5); }
  schritt(dt, bild, spricht) {
    const t = this.ctx.currentTime;
    if (spricht !== this.leise) { this.leise = spricht; const k = spricht ? 0.35 : 1.3; this.natur.gain.setTargetAtTime(spricht ? 0.6 : 1, t, k); this.musik.gain.setTargetAtTime(spricht ? 0.5 : 1, t, k); this.einzel.gain.setTargetAtTime(spricht ? 0.7 : 1, t, k); }
    if (bild.ort !== this.ort) { this.ort = bild.ort; this.streu.clear(); this.verklinge(this.phrase, 4); this.phrase = null; this.pause = 3; if (this.an) for (const n of bild.vorrat) this.hole(n); }
    if (!this.an) return;
    for (const [name, laut, o] of bild.ereignisse) this.spiele(name, laut, o);
    // Streuklänge: seltene Rufe in zufälligem Abstand
    for (const [name, laut, abstand, o] of bild.streu) {
      const r = (this.streu.get(name) ?? zufall([abstand[0] * 0.3, abstand[1] * 0.7])) - dt; this.streu.set(name, r > 0 ? r : zufall(abstand));
      if (r <= 0) this.spiele(name, laut * zufall([0.6, 1]), { tempo: (o?.tempo ?? 1) * zufall([0.95, 1.05]), seite: zufall([-0.8, 0.8]) });
    }
    // Musik: eine Phrase, dann Stille, dann eine andere
    const m = bild.musik; if (!this.phrase || this.phrase.fertig) {
      if (this.phrase) { this.phrase = null; this.pause = zufall(m.pause); }
      if ((this.pause -= dt) <= 0) { const wahl = m.phrasen.filter((p) => p !== this.letzte); this.letzte = wahl[Math.floor(Math.random() * wahl.length)]; this.phrase = this.spiele(`swar-${this.letzte}`, m.laut, { tempo: m.tempo ?? 1, ziel: this.musik }); }
    }
    // Schleifen zehnmal je Sekunde nachführen
    if ((this.uhr -= dt) > 0) return; this.uhr = 0.1;
    for (const [name, v] of Object.entries(bild.schleifen)) { const [laut, tempo] = Array.isArray(v) ? v : [v, 1]; if (laut > 0.004 && !this.schleifen.has(name)) this.beginne(name, tempo); const s = this.schleifen.get(name); if (s) s.soll = laut; }
    for (const s of this.schleifen.values()) {
      const soll = s.name in bild.schleifen && s.soll > 0.004 ? s.soll : 0; if (!s.q.length) continue; // lädt noch
      if (Math.abs(soll - s.wert) > 0.004 || (!soll && s.wert)) { s.wert = soll; s.g.gain.setTargetAtTime(soll, t, 0.9); }
      if (soll) s.stumm = 0; else if ((s.stumm += 0.1) > 7) { s.q.forEach((q) => q.stop()); s.g.disconnect(); this.schleifen.delete(s.name); }
    }
    for (const [n, p] of this.puffer) if (p.da && t - p.zuletzt > (LEICHT ? 25 : 90) && !this.schleifen.has(n) && this.phrase?.name !== n && !bild.vorrat.includes(n)) this.puffer.delete(n); // Speicher freigeben
  }
  schalte(an = !this.an) {
    this.an = an; try { localStorage.setItem('klang', an ? 'an' : 'aus'); } catch { /* ohne Speicher gilt es nur für diesen Besuch */ }
    if (this.ctx) { this.ctx.resume(); this.haupt.gain.setTargetAtTime(an ? 1 : 0, this.ctx.currentTime, 0.15); if (an) this.ort = null; else { this.verklinge(this.phrase, 0.6); this.phrase = null; for (const s of this.schleifen.values()) { s.q.forEach((q) => q.stop(this.ctx.currentTime + 1)); } this.schleifen.clear(); } }
    this.beiWechsel?.(an);
  }
}
export const klang = new Klang();
