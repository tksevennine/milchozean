// Erzählerstimme: liest jede Texttafel vor, für die in stimme/stimmen.json eine Aufnahme steht.
// Der Schlüssel ist der Text selbst. Ändert sich ein Text, schweigt die Stimme, bis er neu eingesprochen ist (scripts/einsprechen.py).
import { LEICHT, entpacke } from './geraet.js';
import AUFNAHMEN from '../stimme/stimmen.json';
const DATEIEN = import.meta.glob('../stimme/*.mp3', { eager: true, query: '?url', import: 'default' });

const RAND = 0.5; // Ruhe nach dem letzten Wort, bevor die Tafel verschwindet
const stumm = () => { try { return localStorage.getItem('stimme') === 'aus'; } catch { return false; } };

class Stimme {
  constructor() { this.an = !stumm() && !/[?&]stumm\b/.test(location.search); this.text = null; this.ende = 0; this.puffer = new Map(); this.quelle = null; }
  aufnahme(text) { return AUFNAHMEN[text]; }
  get gibtEs() { return Object.keys(AUFNAHMEN).length > 0; }
  // Browser erlauben Ton erst nach einem Klick, darum beim Betreten aufrufen
  wecke() {
    if (!this.ctx) {
      const K = window.AudioContext || window.webkitAudioContext; if (!K) return;
      this.ctx = new K(); this.laut = this.ctx.createGain(); this.laut.connect(this.ctx.destination);
      document.addEventListener('visibilitychange', () => (document.hidden ? this.ctx.suspend() : this.ctx.resume())); // im Hintergrund steht auch die Szene
    }
    this.ctx.resume();
  }
  lade(text) {
    const a = this.aufnahme(text); if (!a || !this.ctx) return null;
    if (!this.puffer.has(a.datei)) this.puffer.set(a.datei, (async () => {
      const url = DATEIEN[`../stimme/${a.datei}`]; let roh;
      if (url.startsWith('data:')) roh = Uint8Array.from(atob(url.slice(url.indexOf(',') + 1)), (c) => c.charCodeAt(0)).buffer; else roh = await (await fetch(url)).arrayBuffer();
      return entpacke(this.ctx, roh);
    })().catch((e) => { console.warn('Aufnahme nicht abspielbar', a.datei, e); return null; }));
    if (LEICHT) for (const k of [...this.puffer.keys()].slice(0, -3)) if (k !== a.datei) this.puffer.delete(k); // nur die letzten Aufnahmen behalten
    return this.puffer.get(a.datei);
  }
  // Die Tafel zeigt jetzt diesen Text (null: keine Tafel)
  sage(text) { if (text === this.text) return; this.text = text; this.beginne(); }
  async beginne() {
    this.schweige(); const text = this.text; if (!text || !this.an || !this.ctx) return;
    const b = await this.lade(text); if (!b || text !== this.text || !this.an || this.quelle) return;
    const q = this.ctx.createBufferSource(), g = this.ctx.createGain(); q.buffer = b; q.connect(g).connect(this.laut); q.start();
    this.quelle = { q, g }; this.ende = this.ctx.currentTime + b.duration;
  }
  schweige() {
    if (!this.quelle) return; const { q, g } = this.quelle, t = this.ctx.currentTime; this.quelle = null; this.ende = 0;
    g.gain.setValueAtTime(1, t); g.gain.linearRampToValueAtTime(0, t + 0.25); q.stop(t + 0.3);
  }
  get spricht() { return !!this.quelle && this.ctx.state === 'running' && this.ctx.currentTime < this.ende; }
  // Zeitschritt einer Szene: platz ist die Standzeit der Tafel, rest die Zeit bis zu ihrem Ende.
  // Braucht die Stimme länger, läuft die Szene gleichmäßig etwas langsamer. Notfalls wartet sie am Ende der Tafel.
  schritt(dt, text, platz, rest) {
    const a = text && this.an && this.ctx?.state === 'running' && this.aufnahme(text); if (!a) return dt;
    if (rest > 0 && rest <= platz) dt *= Math.min(1, platz / (a.dauer + RAND));
    return rest > 0 && dt >= rest && text === this.text && this.spricht ? 0 : dt;
  }
  schalte(an = !this.an) {
    this.an = an; try { localStorage.setItem('stimme', an ? 'an' : 'aus'); } catch { /* ohne Speicher gilt es nur für diesen Besuch */ }
    if (an) { this.wecke(); this.beginne(); } else this.schweige(); this.beiWechsel?.(an);
  }
}
export const stimme = new Stimme();
