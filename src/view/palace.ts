import * as T from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import type { Room } from '../core/room';
import { ENEMIES } from '../core/data';
import { FEAST } from '../core/village';
import { glow } from './fx';
import { classify, give, surface } from './surface';

/** Tinte de cada sala del Palacio, sobre las mismas luces que la mazmorra. */
export const PALACE = { bg: 0x150d22, sky: 0xc0a8f0, tint: 0xf0e6f6, floor: 0xd6cae6, torch: 0xffd27a };
/** Lo que hay que subir para asomar sobre las baldosas. */
const LIFT = 0.05;
const paint = (g: T.BufferGeometry, hex: number) => { const p = g.index ? g.toNonIndexed() : g; p.deleteAttribute('uv'); const c = new T.Color(hex), n = p.getAttribute('position').count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) c.toArray(a, i * 3); p.setAttribute('color', new T.BufferAttribute(a, 3)); return give(p, classify(p, (_, o) => o.copy(c), 'tool')); };
const box = (w: number, h: number, d: number, x: number, y: number, z: number, hex: number) => paint(new T.BoxGeometry(w, h, d).translate(x, y, z), hex);
const own = (parts: T.BufferGeometry[]) => { const m = new T.Mesh(mergeGeometries(parts), surface()); parts.forEach(p => p.dispose()); m.userData.own = true; m.receiveShadow = true; return m; };

/** Alfombra, trono y losas del tributo. Devuelve lo que se mueve en cada fotograma. */
export function court(room: Room, group: T.Group): (t: number, dt: number) => void {
  const { hd, tax } = room, boss = room.type === 'boss';
  if (!tax) { const rug = own([box(3.2, 0.03, hd * 2 - 2, 0, 0.03, 0, 0x7a2440), box(0.14, 0.035, hd * 2 - 2, -1.5, 0.032, 0, 0xd9a640), box(0.14, 0.035, hd * 2 - 2, 1.5, 0.032, 0, 0xd9a640)]); rug.position.y = LIFT; group.add(rug); return () => {}; }
  if (boss) group.add(own([box(6, 0.3, 2.4, 0, 0.15, -hd + 0.6, 0x8a7a9c), box(2.2, 0.7, 1.4, 0, 0.6, -hd + 0.3, 0x4a2f5e), box(2.2, 3.6, 0.4, 0, 2, -hd - 0.1, 0x5a3a70), box(0.35, 1.3, 1.4, -1.1, 0.95, -hd + 0.3, 0xd9a640), box(0.35, 1.3, 1.4, 1.1, 0.95, -hd + 0.3, 0xd9a640), box(2.5, 0.35, 0.5, 0, 3.9, -hd - 0.1, 0xd9a640), paint(new T.ConeGeometry(0.3, 0.9, 5).translate(0, 4.5, -hd - 0.1), 0xffd45e)]));
  const frame: T.BufferGeometry[] = [], lights = new Map<object, { g: T.Mesh; m: T.MeshBasicMaterial; k: number }>();
  for (const s of tax.slabs) {
    const { x, z } = s, w = s.hw * 2 - 0.2, d = s.hd * 2 - 0.2; frame.push(box(w, 0.03, d, x, 0.035, z, 0x5c4a78)); for (const q of [-1, 1]) frame.push(box(w, 0.045, 0.12, x, 0.045, z + q * (d / 2 - 0.06), 0xb8892f), box(0.12, 0.045, d, x + q * (w / 2 - 0.06), 0.045, z, 0xb8892f)); frame.push(paint(new T.TorusGeometry(0.5, 0.06, 4, 18).rotateX(-Math.PI / 2).translate(x, 0.06, z), 0xb8892f));
    const m = new T.MeshBasicMaterial({ color: 0xffc83c, transparent: true, opacity: 0, depthWrite: false, fog: false }), g = new T.Mesh(new T.PlaneGeometry(w, d).rotateX(-Math.PI / 2), m); g.position.set(x, 0.08 + LIFT, z); g.renderOrder = 1; g.userData.own = true; g.visible = false; group.add(g); lights.set(s, { g, m, k: 0 }); 
  }
  const plates = own(frame); plates.material = surface({ flat: true, clear: true }); plates.position.y = LIFT; group.add(plates);
  // Hilo del Heraldo y escudo de quien nombra: enseñan a quién hay que callar.
  const wire = new T.MeshBasicMaterial({ color: 0xffe08a, transparent: true, opacity: 0.75, blending: T.AdditiveBlending, depthWrite: false, fog: false }), shellMat = new T.MeshBasicMaterial({ color: 0xffe08a, transparent: true, opacity: 0.3, wireframe: true, blending: T.AdditiveBlending, depthWrite: false, fog: false });
  const links = [0, 1, 2].map(() => { const line = new T.Mesh(new T.BoxGeometry(0.09, 0.09, 1), wire), shell = new T.Mesh(new T.IcosahedronGeometry(1, 1), shellMat); line.visible = shell.visible = false; line.userData.own = shell.userData.own = true; group.add(line, shell); return { line, shell }; });
  return (t, dt) => {
    for (const s of tax.slabs) {
      const l = lights.get(s)!, on = tax.lit.includes(s), want = !on ? 0 : tax.phase === 'on' ? 0.62 : 0.24 + Math.sin(tax.t * 12) * 0.14;
      l.k += (want - l.k) * Math.min(1, dt * 14); l.g.visible = l.k > 0.01; l.m.opacity = l.k; l.m.color.set(tax.phase === 'on' ? 0xff9a2e : 0xffe08a);
    }
    let n = 0; for (const h of room.enemies) { if (h.kind !== 'herald' || n > 2) continue; const e = room.enemies.find(o => o.id === h.ward); if (!e || !room.warded(e)) continue; const { line, shell } = links[n++], d = Math.hypot(e.x - h.x, e.z - h.z), r = ENEMIES[e.kind].r * 1.5 + 0.55; line.visible = shell.visible = true; line.position.set((e.x + h.x) / 2, 1.7, (e.z + h.z) / 2); line.rotation.y = Math.atan2(e.x - h.x, e.z - h.z); line.scale.set(1, 1, Math.max(0.1, d)); shell.position.set(e.x, r * 0.9, e.z); shell.scale.setScalar(r); shell.rotation.y = t; }
    for (; n < 3; n++) links[n].line.visible = links[n].shell.visible = false;
  };
}
/** Lo que cambia en la aldea según el final: hoguera del libro, o la corona en su pedestal. Banderines en los dos. */
export function feast(ending: number, group: T.Group) {
  const parts: T.BufferGeometry[] = [], hues = ending === 1 ? [0xff7a50, 0xffd45e, 0x7fd08a, 0x6fb8e8] : [0x7a4fb0, 0xd9a640], posts: [number, number][] = [[-3.6, -3.6], [3.4, -4.6], [3.2, 4.4], [-3.8, 4]];
  posts.forEach(([x, z], k) => {
    parts.push(paint(new T.CylinderGeometry(0.07, 0.09, 3.4, 6).translate(x, 1.7, z), 0x8a5a34)); const [a, c] = posts[(k + 1) % 4], n = 9;
    for (let i = 1; i < n; i++) { const q = i / n, y = 3.3 - Math.sin(q * Math.PI) * 0.7; parts.push(paint(new T.ConeGeometry(0.2, 0.46, 3).rotateZ(Math.PI).scale(1, 1, 0.25).rotateY(Math.atan2(a - x, c - z) + Math.PI / 2).translate(x + (a - x) * q, y, z + (c - z) * q), hues[(i + k) % hues.length])); }
  });
  const [x, z] = FEAST;
  if (ending === 1) { for (let k = 0; k < 5; k++) parts.push(paint(new T.CylinderGeometry(0.09, 0.11, 1.1, 5).rotateX(0.7).translate(0, 0.35, 0.3).rotateY(k * 1.257).translate(x, 0, z), 0x6b4326)); const f = glow(0xffa040, 2.6, 0.85); f.position.set(x, 0.9, z); group.add(f); }
  else { parts.push(box(0.9, 0.9, 0.9, x, 0.45, z, 0xb8aec8), box(1.1, 0.14, 1.1, x, 0.95, z, 0xd9a640)); for (let k = 0; k < 6; k++) parts.push(paint(new T.ConeGeometry(0.08, 0.36, 4).translate(Math.sin(k * 1.047) * 0.3, 1.45, Math.cos(k * 1.047) * 0.3).translate(x, 0, z), 0xffd45e)); parts.push(paint(new T.CylinderGeometry(0.33, 0.33, 0.24, 10).translate(x, 1.18, z), 0xe0ac3a)); const f = glow(0xc9a6ff, 2.4, 0.6); f.position.set(x, 1.4, z); group.add(f); }
  const m = own(parts); m.castShadow = true; group.add(m);
}
