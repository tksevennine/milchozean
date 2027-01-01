// Nur auf Handys und Tablets: Von den fünf fernen Szenen liegt höchstens eine im Speicher.
// Solange eine Szene fehlt, steht ein stiller Platzhalter an ihrer Stelle. Gebaut wird sie, sobald man in ihre Nähe kommt.
import * as THREE from 'three';
import { YAMA, BODHI } from './world.js';
import { erleichtere, raeumeAb } from './geraet.js';

const nichts = () => {};
export const platzhalter = (mehr) => ({ leer: true, gruppe: new THREE.Group(), szene: new THREE.Scene(), stimmung: new THREE.Vector3(1, 1, 1), tiefe: 0, t: 0, nr: -1, an: false, fertig: false, laeuft: false, auf: null, drin: false, schritt: nichts, zeige: nichts, vonVorn: nichts, weiter: nichts, verlasse: nichts, ...mehr });

// Welche Szene gehört zu diesem Ort? hat: die geladene. Der Abstand zwischen Laden und Freigeben verhindert Hin und Her an der Grenze.
function zone({ x, z }, hat) {
  if (x > YAMA.ab) return z > BODHI.abZ ? 'bodhi' : 'yama';
  if (z > (hat === 'kuru' ? 176 : 196)) return 'kuru';
  if (x < (hat === 'gan' ? -150 : -172)) return 'gan';
  if (x > (hat === 'jan' ? 150 : 172)) return 'jan';
  return null;
}
const ruhe = () => new Promise((ok) => requestAnimationFrame(() => setTimeout(ok, 0)));

export class Nachlader {
  // bau: je Name eine Funktion, die die Szene erzeugt. setze(name, szene|null) tauscht sie in der Welt aus
  constructor({ bau, setze, zeichne, bleibt, schleier }) { Object.assign(this, { bau, setze, zeichne, bleibt, schleier, hat: null, da: null, baut: false }); }
  // Muss erst gebaut werden? Dann ruht die Welt so lange
  pruefe(pos) {
    if (this.baut) return true; const soll = zone(pos, this.hat); if (soll === this.hat) return false;
    if (this.da) { const alt = this.da, name = this.hat; this.da = this.hat = null; alt.zeige(null); const w = [alt.gruppe, alt.szene].filter(Boolean); this.setze(name, null); raeumeAb(w, this.bleibt); }
    if (!soll) return false;
    this.baut = true; this.lade(soll); return true;
  }
  async lade(name) {
    this.schleier(true); await ruhe(); await ruhe();
    try { const s = this.bau[name](); await ruhe(); erleichtere(s.szene ?? s.gruppe); this.da = s; this.hat = name; this.setze(name, s); await this.zeichne(s.szene ?? null, s.ort ?? s.gruppe); this.schleier(false); this.baut = false; } catch (e) { console.error(e); this.schleier(true, true); }
  }
}
