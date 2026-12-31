// Gehen, Umsehen, Rennen, Touch, Freiflug. Grenzen bremsen weich ab.
import * as THREE from 'three';
import { boden, gelaende, grenze, meerY, smooth, clamp, TERRASSE as T, YAMA } from './world.js';

export class Steuerung {
  constructor(kamera, flaeche, kreise) {
    Object.assign(this, { kamera, kreise, gier: 0, nick: 0, flug: false, aktiv: false, taste: new Set(), v: new THREE.Vector3(), pos: new THREE.Vector3(), y: 0, weg: 0, stick: null, blick: null });
    kamera.rotation.order = 'YXZ';
    addEventListener('keydown', (e) => {
      if (!this.aktiv || e.metaKey || e.ctrlKey) return;
      this.taste.add(e.code);
      if (e.code === 'KeyF' && !e.repeat) { this.flug = !this.flug; document.getElementById('flug').hidden = !this.flug; }
      if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) e.preventDefault();
    });
    addEventListener('keyup', (e) => this.taste.delete(e.code));
    addEventListener('blur', () => this.taste.clear());
    flaeche.addEventListener('contextmenu', (e) => e.preventDefault());
    const dreh = (dx, dy, k) => { this.gier -= dx * k; this.nick = clamp(this.nick - dy * k, -1.45, 1.45); };
    this.fange = () => { try { flaeche.requestPointerLock?.()?.catch?.(() => {}); } catch { /* ohne Sperre geht Ziehen */ } };
    document.addEventListener('mousemove', (e) => {
      if (!this.aktiv) return;
      if (document.pointerLockElement === flaeche) dreh(clamp(e.movementX, -160, 160), clamp(e.movementY, -160, 160), 0.0021);
    });
    const knopf = document.getElementById('stick'), punkt = knopf.firstElementChild;
    flaeche.addEventListener('pointerdown', (e) => {
      if (!this.aktiv) return;
      if (e.pointerType === 'touch' && e.clientX < innerWidth * 0.45 && !this.stick) {
        this.stick = { id: e.pointerId, x: e.clientX, y: e.clientY, dx: 0, dy: 0 };
        knopf.style.cssText = `display:block;left:${e.clientX}px;top:${e.clientY}px`; punkt.style.transform = '';
      } else if (!this.blick) {
        this.blick = { id: e.pointerId, x: e.clientX, y: e.clientY };
        if (e.pointerType === 'mouse') this.fange();
      }
      if (document.pointerLockElement !== flaeche) flaeche.setPointerCapture?.(e.pointerId);
    });
    flaeche.addEventListener('pointermove', (e) => {
      if (this.stick?.id === e.pointerId) {
        let dx = e.clientX - this.stick.x, dy = e.clientY - this.stick.y; const l = Math.hypot(dx, dy) || 1, k = Math.min(l, 55) / l;
        dx *= k; dy *= k; punkt.style.transform = `translate(${dx}px,${dy}px)`;
        this.stick.dx = dx / 55; this.stick.dy = dy / 55;
      } else if (this.blick?.id === e.pointerId && document.pointerLockElement !== flaeche) {
        dreh(e.clientX - this.blick.x, e.clientY - this.blick.y, e.pointerType === 'touch' ? -0.0042 : -0.0032);
        this.blick.x = e.clientX; this.blick.y = e.clientY;
      }
    });
    const los = (e) => {
      if (this.stick?.id === e.pointerId) { this.stick = null; knopf.style.display = 'none'; }
      if (this.blick?.id === e.pointerId) this.blick = null;
    };
    flaeche.addEventListener('pointerup', los); flaeche.addEventListener('pointercancel', los);
  }

  setze(x, z, gier = 0, nick = 0, hoehe) {
    this.pos.set(x, 0, z); this.gier = gier; this.nick = nick; this.v.set(0, 0, 0);
    this.y = hoehe ?? boden(x, z) + 1.7; this.flug = hoehe !== undefined; this.richte();
  }

  richte() { this.kamera.position.set(this.pos.x, this.y, this.pos.z); this.kamera.rotation.set(this.nick, this.gier, 0); }

  // Widerstand 0..1: Hang hinauf und ins tiefe Wasser
  sperre(x, z) {
    const g = gelaende(x, z), treppe = Math.abs(x) < T.treppeHalb && z < -95 && z > -114;
    return Math.max(grenze(x, z), treppe ? 0 : smooth(-0.1, 1.0, meerY(z) - g));
  }

  schritt(dt) {
    const k = this.taste, an = (...c) => (c.some((n) => k.has(n)) ? 1 : 0);
    let vx = an('KeyD', 'ArrowRight') - an('KeyA', 'ArrowLeft'), vz = an('KeyS', 'ArrowDown') - an('KeyW', 'ArrowUp');
    let renn = an('ShiftLeft', 'ShiftRight');
    if (this.stick) { vx = this.stick.dx; vz = this.stick.dy; renn = Math.hypot(vx, vz) > 0.94 ? 0.75 : 0; }
    const l = Math.hypot(vx, vz); if (l > 1) { vx /= l; vz /= l; }
    const tempo = this.flug ? 26 + 70 * renn : 5.2 + 7.3 * renn, s = Math.sin(this.gier), c = Math.cos(this.gier);
    const zug = 1 - Math.exp(-dt * 9);
    this.v.x += ((vx * c + vz * s) * tempo - this.v.x) * zug;
    this.v.z += ((vz * c - vx * s) * tempo - this.v.z) * zug;
    if (this.flug) {
      const cn = Math.cos(this.nick);
      this.pos.x += this.v.x * dt * cn; this.pos.z += this.v.z * dt * cn;
      this.y += (-vz * Math.sin(this.nick) + an('Space', 'KeyE') - an('KeyC', 'KeyQ')) * tempo * dt;
      if (this.pos.x > YAMA.ab) { const Y = YAMA; this.pos.x = clamp(this.pos.x, Y.x - 60, Y.x + 60); this.pos.z = clamp(this.pos.z, Y.z - 45, Y.z + 75); this.y = clamp(this.y, Y.y + 0.6, Y.y + 45); } else if (this.pos.x > 3000) this.pos.x = 3000;
      return this.richte();
    }
    let dx = this.v.x * dt, dz = this.v.z * dt;
    const e = 0.6, w = this.sperre(this.pos.x, this.pos.z);
    if (w > 0) { // nur den Anteil in Richtung Grenze bremsen, seitlich gleitet man
      const gx = this.sperre(this.pos.x + e, this.pos.z) - this.sperre(this.pos.x - e, this.pos.z), gz = this.sperre(this.pos.x, this.pos.z + e) - this.sperre(this.pos.x, this.pos.z - e);
      const gl = Math.hypot(gx, gz);
      if (gl > 1e-6) { const nx = gx / gl, nz = gz / gl, raus = dx * nx + dz * nz; if (raus > 0) { dx -= nx * raus * w; dz -= nz * raus * w; } }
    }
    let x = this.pos.x + dx, z = this.pos.z + dz;
    for (const o of this.kreise) {
      const ox = x - o.x, oz = z - o.z, d = Math.hypot(ox, oz), r = o.r + 0.35;
      if (d < r && d > 1e-4) { x = o.x + (ox / d) * r; z = o.z + (oz / d) * r; }
    }
    // Hohe Kanten (Plattform, Treppenwangen) von unten nicht besteigbar
    const h0 = boden(this.pos.x, this.pos.z), kante = (a, b) => boden(a, b) - h0 > 0.75;
    if (kante(x, z)) { if (!kante(x, this.pos.z)) z = this.pos.z; else if (!kante(this.pos.x, z)) x = this.pos.x; else { x = this.pos.x; z = this.pos.z; } }
    this.weg += Math.hypot(x - this.pos.x, z - this.pos.z);
    this.pos.x = x; this.pos.z = z;
    const ziel = Math.max(boden(x, z), meerY(z) - 1.1) + 1.7 + Math.sin(this.weg * 1.9) * 0.035;
    this.y += (ziel - this.y) * (1 - Math.exp(-dt * 11));
    this.richte();
  }
}
