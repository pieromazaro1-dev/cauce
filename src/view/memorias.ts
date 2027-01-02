import * as T from 'three';
import type { MemId, SkillId } from '../core/hero';
import type { Ally, Ev } from '../core/room';
import type { Arcs, Particles } from './fx';
import { glow } from './fx';
import { prop } from './assets';
/** Lo que se ve de las Memorias: el gesto del héroe, el efecto en el suelo y lo que queda vivo en la sala. Las reglas están en `core/room.ts`. */

/** Gesto y duración de cada habilidad. */
export const GESTURE: Record<SkillId, readonly [string, number]> = {
  spin: ['2H_Melee_Attack_Spin', 0.62], charge: ['1H_Melee_Attack_Stab', 0.5], ward: ['Block', 0.4], meteor: ['Spellcast_Raise', 0.7], nova: ['Spellcast_Raise', 0.6], blink: ['Dodge_Forward', 0.3], volley: ['2H_Ranged_Shoot', 0.5], trap: ['PickUp', 0.45], leap: ['Dodge_Backward', 0.4],
  rift: ['2H_Melee_Attack_Chop', 0.55], hook: ['Throw', 0.5], howl: ['Spellcast_Raise', 0.5], chime: ['Spellcast_Raise', 0.65], wisp: ['Spellcast_Shoot', 0.4], roots: ['Spellcast_Raise', 0.5], embers: ['Dodge_Forward', 0.25], stillhour: ['Spellcast_Raise', 0.4], tether: ['1H_Melee_Attack_Stab', 0.35], disc: ['Throw', 0.45], fade: ['Dodge_Backward', 0.25], flock: ['Throw', 0.45],
};
export const HUE: Record<SkillId, number> = { spin: 0x9fd8ff, charge: 0xffd9a0, ward: 0xffd166, meteor: 0xff7a30, nova: 0x8fe4ff, blink: 0xc07aff, volley: 0xbfffa0, trap: 0xbfffa0, leap: 0xbfffa0, rift: 0xffb060, hook: 0xffe0a8, howl: 0xbcd0ff, chime: 0xffd76a, wisp: 0xffe08a, roots: 0x9ade60, embers: 0xff7a2a, stillhour: 0x9fd0ff, tether: 0xe8d8b0, disc: 0xffc870, fade: 0x8f7ac8, flock: 0xb0a0d8 };

const flat = (c: number, o = 1) => new T.MeshBasicMaterial({ color: c, transparent: true, opacity: o, depthWrite: false, fog: false, side: T.DoubleSide });
/** Grieta en zigzag sobre el suelo, de un extremo al otro. */
function crack(len: number, w: number) {
  const p: number[] = [], n = Math.max(4, Math.round(len / 0.55)), at = (k: number) => [(k && k < n ? (k % 2 ? 1 : -1) * (0.12 + (k * 37 % 10) / 60) : 0), k / n * len, k === n ? 0 : w * (0.6 + (k * 53 % 10) / 18)];
  for (let k = 0; k < n; k++) { const [x, z, a] = at(k), [u, v, b] = at(k + 1); p.push(x - a, 0, z, x + a, 0, z, u + b, 0, v, x - a, 0, z, u + b, 0, v, u - b, 0, v); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); return g;
}
const ROOT = new T.ConeGeometry(0.13, 1, 5).translate(0, 0.5, 0), BARK = new T.MeshLambertMaterial({ color: 0xa87a48, flatShading: true }), LEAF = new T.MeshLambertMaterial({ color: 0x9be060, flatShading: true }), ROPE = new T.BoxGeometry(0.07, 0.07, 1).translate(0, 0, 0.5), WING = new T.BufferGeometry(), BODY = new T.ConeGeometry(0.13, 0.55, 5).rotateX(Math.PI / 2), FEATHER = new T.MeshBasicMaterial({ color: 0x54488c, side: T.DoubleSide }), ORB = new T.IcosahedronGeometry(1, 1);
WING.setAttribute('position', new T.Float32BufferAttribute([0, 0, 0.2, 0, 0, -0.16, 0.62, 0, -0.1], 3));

/** Los anillos que alcanzan a toda la sala se dibujan sin salirse de ella. */
const INSIDE = 5.6;
interface Mark { o: T.Object3D; t: number; d: number; step?: (o: T.Object3D, k: number, t: number) => void }
export class MemoryView {
  readonly group = new T.Group(); private marks: Mark[] = [];
  constructor(private bits: Particles, private arcs: Arcs) {}
  private put(o: T.Object3D, d: number, step?: Mark['step']) { this.group.add(o); this.marks.push({ o, t: 0, d, step }); return o; }
  clear() { for (const m of this.marks) this.drop(m.o); this.marks = []; }
  /** Solo se sueltan las piezas hechas para esta marca; las compartidas se quedan. */
  private drop(o: T.Object3D) { o.removeFromParent(); o.traverse(c => { const m = c as T.Mesh; if (m.userData.own) { m.geometry.dispose(); (m.material as T.Material).dispose(); } else if (m.userData.mat) (m.material as T.Material).dispose(); }); }
  event(e: Extract<Ev, { t: 'mem' }>) {
    const { x, z } = e, c = HUE[e.id], a = e.ang ?? 0, l = e.len ?? 0, s = Math.sin(a), q = Math.cos(a), b = this.bits;
    if (e.id === 'rift') {
      const g = new T.Group(); for (const [w, hue, y] of [[0.42, 0xff8a30, 0.16], [0.24, 0x140a08, 0.17]] as const) { const m = new T.Mesh(crack(l, w), flat(hue, 0.95)); m.position.y = y; m.userData.own = true; m.renderOrder = 3; g.add(m); } g.position.set(x, 0, z); g.rotation.y = a;
      this.put(g, 0.95, (o, k) => { for (const m of o.children) ((m as T.Mesh).material as T.MeshBasicMaterial).opacity = 0.95 * Math.min(1, (1 - k) * 2.2); });
      for (let k = 0.6; k < l; k += 0.7) { b.burst(x + s * k, 0.2, z + q * k, c, 4, 1.6, { up: 7 }); b.burst(x + s * k, 0.2, z + q * k, 0x8a7460, 2, 1.2, { up: 3, size: 1.8, swell: 1 }); }
    } else if (e.id === 'hook' || e.id === 'tether') {
      // El gancho sale del enemigo hacia el héroe; el cabo, del héroe hacia delante.
      const m = new T.Mesh(ROPE, flat(c, 0.95)); m.userData.mat = true; m.position.set(x, 1, z); m.rotation.y = e.id === 'hook' ? a + Math.PI : a; m.scale.z = Math.max(0.3, l + (e.id === 'hook' ? 1.5 : 0.8)); const d = e.id === 'hook' ? 0.3 : 0.38; this.put(m, d, (o, k) => { if (e.id === 'tether') return; o.scale.z = Math.max(0.3, (l + 1.5) * (1 - k * 0.7)); });
      b.burst(x, 1, z, c, 8, 2.6); if (e.id === 'tether') b.burst(x + s * l, 1, z + q * l, c, 12, 3);
    } else if (e.id === 'howl') { for (const k of [0.45, 0.75, 1]) this.arcs.add(x, z, 0, e.r * k, 6.283, c, 0.3 + k * 0.3, 0.35, 0.9); b.burst(x, 1.4, z, c, 26, 7, { up: 2 }); }
    else if (e.id === 'chime') { for (const k of [0.3, 0.6, 1]) this.arcs.add(x, z, 0, INSIDE * k, 6.283, c, 0.45 + k * 0.5, 0.2, 1.2); b.burst(x, 2, z, c, 40, 8, { up: 4, life: 0.9 }); }
    else if (e.id === 'roots') {
      const g = new T.Group(); for (let k = 0; k < 11; k++) { const r = k < 3 ? 0.55 : 0.5 + (k * 29 % 10) / 10 * (e.r - 0.9), w = k * 2.4, m = new T.Mesh(ROOT, k % 4 === 3 ? LEAF : BARK); m.position.set(Math.sin(w) * r, 0, Math.cos(w) * r); m.rotation.set(Math.cos(w) * -0.5, w, Math.sin(w) * 0.45); m.scale.setScalar(1.1 + (k * 17 % 10) / 9); g.add(m); }
      g.position.set(x, 0, z); this.put(g, 2.5, (o, _k, t) => { o.scale.y = Math.min(1, t * 9) * Math.min(1, (2.5 - t) * 5); }); this.arcs.add(x, z, 0, e.r, 6.283, c, 0.5, 0.05, 0.25); b.burst(x, 0.3, z, c, 26, 4, { up: 5 });
    } else if (e.id === 'stillhour') {
      // Una esfera de reloj en el suelo: la aguja da la vuelta en lo que dura.
      const g = new T.Group(); for (let k = 0; k < 12; k++) { const m = new T.Mesh(new T.PlaneGeometry(k % 3 ? 0.14 : 0.24, k % 3 ? 0.4 : 0.7).rotateX(-Math.PI / 2), flat(c, 0.8)); m.userData.own = true; const w = k * Math.PI / 6; m.position.set(Math.sin(w) * 3.2, 0.17, Math.cos(w) * 3.2); m.rotation.y = w; g.add(m); } const hand = new T.Mesh(new T.PlaneGeometry(0.16, 2.7).rotateX(-Math.PI / 2).translate(0, 0, 1.35), flat(0xffffff, 0.85)); hand.userData.own = true; hand.position.y = 0.18; g.add(hand); g.position.set(x, 0, z);
      this.put(g, 1.5, (o, k) => { o.children[12].rotation.y = -k * Math.PI * 2; for (const m of o.children) ((m as T.Mesh).material as T.MeshBasicMaterial).opacity = 0.85 * Math.min(1, (1 - k) * 5); }); this.arcs.add(x, z, 0, 3.9, 6.283, c, 1.2, 0.02, 0.4);
    } else if (e.id === 'fade') { b.burst(x, 1, z, 0x6a5a9a, 26, 2.2, { size: 2.2, swell: 1.2, grav: -0.5, up: 1.4, life: 0.8 }); }
    else if (e.id === 'flock') b.burst(x, 1.4, z, c, 20, 3.4, { up: 3 });
    else { b.burst(x, 0.8, z, c, 22, 3, { up: 5 }); this.arcs.add(x, z, 0, 1.4, 6.283, c, 0.35, 0.5, 0.4); }
  }
  /** Lo recordado: un destello que sube desde el héroe. */
  recall(x: number, z: number, learned: boolean) { const c = learned ? 0xffd34d : 0xc9a6ff; this.arcs.add(x, z, 0, 2.2, 6.283, c, 0.9, 0.9, 0.3); this.bits.burst(x, 0.4, z, c, 44, 2.6, { up: 8, life: 1 }); }
  update(dt: number) { let n = 0; for (const m of this.marks) { m.t += dt; if (m.t >= m.d) { this.drop(m.o); continue; } m.step?.(m.o, m.t / m.d, m.t); this.marks[n++] = m; } this.marks.length = n; }
  /** Figura de lo que queda vivo. Se crea una vez y se mueve cada fotograma con `pose`. */
  make(a: Ally): T.Object3D {
    const g = new T.Group();
    if (a.kind === 'wisp') { const o = new T.Mesh(ORB, new T.MeshBasicMaterial({ color: 0xfff2c8, fog: false })); o.scale.setScalar(0.2); g.add(o, glow(0xffc860, 3, 0.85)); for (let k = 0; k < 4; k++) { const b = new T.Mesh(ROPE, BARK); b.rotation.x = -Math.PI / 2; b.scale.set(0.6, 0.6, 0.6); b.position.set(Math.sin(k * 1.571) * 0.26, -0.3, Math.cos(k * 1.571) * 0.26); g.add(b); } }
    else if (a.kind === 'coal') { const f = glow(0xff7a2a, 1.9, 0.6); f.position.y = 0.3; const o = new T.Mesh(ORB, new T.MeshBasicMaterial({ color: 0xffa040, fog: false })); o.scale.set(0.16, 0.07, 0.16); g.add(o, f); }
    else if (a.kind === 'flock') for (let k = 0; k < 6; k++) { const b = new T.Group(); b.add(new T.Mesh(BODY, FEATHER)); for (const s of [1, -1]) { const w = new T.Mesh(WING, FEATHER); w.scale.x = s; b.add(w); } b.scale.setScalar(1.25); g.add(b); }
    else { const m = prop('armas', '~disc', 1.25), i = new T.Group(); m.rotation.x = -Math.PI / 2; i.add(m); g.add(i, glow(0xffc870, 1.6, 0.5)); }
    return g;
  }
  pose(a: Ally, o: T.Object3D, time: number) {
    if (a.kind === 'wisp') { o.position.set(a.x, 1.7 + Math.sin(time * 3) * 0.12, a.z); o.rotation.y = time; if (Math.random() < 0.35) this.bits.burst(a.x, 1.6, a.z, 0xffc860, 1, 0.5, { life: 0.5, grav: -1, up: 0.4 }); }
    else if (a.kind === 'coal') { o.position.set(a.x, 0.1, a.z); o.scale.setScalar(Math.min(1, a.t * 2.5) * (0.9 + Math.sin(time * 14 + a.id) * 0.1)); if (Math.random() < 0.14) this.bits.burst(a.x, 0.2, a.z, 0xff8a30, 1, 0.5, { life: 0.6, grav: -2, up: 1 }); }
    else if (a.kind === 'flock') { o.position.set(a.x, 0, a.z); for (const [k, b] of o.children.entries()) { const w = time * (2.6 + k * 0.22) + k * 1.05, r = 0.9 + (k % 3) * 0.45, out = Math.max(1, 3.6 - a.t * 1.1), rise = a.t < 0.5 ? (0.5 - a.t) * 7 : 0; b.position.set(Math.sin(w) * r * out, 1.1 + (k % 3) * 0.4 + Math.sin(time * 5 + k) * 0.3 + rise, Math.cos(w) * r * out); b.rotation.y = w + Math.PI / 2; const f = Math.sin(time * 22 + k * 2) * 0.8; b.children[1].rotation.z = f; b.children[2].rotation.z = -f; } }
    else { o.position.set(a.x, 1, a.z); o.children[0].rotation.y = time * 22; if (Math.random() < 0.6) this.bits.burst(a.x, 1, a.z, 0xffc870, 1, 0.3, { life: 0.3, grav: 0, up: 0.1 }); }
  }
}
/** Qué voz lleva cada Memoria: reutiliza la mesa de sonidos del juego. */
export const VOICE: Record<MemId, 'quake' | 'steal' | 'debt' | 'toll' | 'cast' | 'plant' | 'meteor' | 'ultMage' | 'charge' | 'knife' | 'blink' | 'volley'> = { rift: 'quake', hook: 'steal', howl: 'debt', chime: 'toll', wisp: 'cast', roots: 'plant', embers: 'meteor', stillhour: 'ultMage', tether: 'charge', disc: 'knife', fade: 'blink', flock: 'volley' };
