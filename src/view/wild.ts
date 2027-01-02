import * as T from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import type { Obstacle, Room } from '../core/room';
import { Rng } from '../core/rng';
import { Noise } from '../core/noise';
import { layer } from './capas';
import type { RoomType } from '../core/run';
import { MAX_PATCHES, PLATE, SPROUT } from '../core/wilds';
import { Batch } from './assets';
import { Shafts, Flames, Motes, turf } from './alive';
import { ABOVE } from './dark';
import { anchors, glow } from './fx';
import { FLOOD, flood } from './mine';
import { reflectable } from './mirror';
import { KIND, surface, swayDepth } from './surface';
import type { Place } from './places';
import { join, type Bit } from './tools';

/** Bosque y Ruinas: al aire libre, con suelo, límites y luz propios. Nada de esto sale de la mazmorra. */
const HALF = Math.PI / 2, TAU = Math.PI * 2;
const VERTEX = surface({ flat: true }), THORN = surface({ flat: true, clear: true }), TRAP = surface({ flat: true, clear: true });
type Tone = { bg: number; sky: number; low: number; sun: number; power: number };
const WOOD: Partial<Record<RoomType, Tone>> & { combat: Tone } = {
  dark: { bg: 0x0c1826, sky: 0x7f98c8, low: 0x24402c, sun: 0x9ab4e8, power: 1.1 }, flood: { bg: 0x2a5a60, sky: 0xa8dce0, low: 0x34584c, sun: 0xe8e0b0, power: 1.8 }, sleeper: { bg: 0x33304c, sky: 0xc0a8d8, low: 0x3c4a34, sun: 0xffb890, power: 1.6 }, hoard: { bg: 0x5a5a2a, sky: 0xfff0a8, low: 0x5a6a30, sun: 0xffe080, power: 2 },
  combat: { bg: 0x1f4a44, sky: 0x9fe0c8, low: 0x3a5a30, sun: 0xffd08a, power: 1.7 }, elite: { bg: 0x4a2a48, sky: 0xe0a8c8, low: 0x4a4030, sun: 0xff9a70, power: 1.8 },
  boss: { bg: 0x16283f, sky: 0x9ab8e8, low: 0x2c4a38, sun: 0xc8e0ff, power: 1.6 }, story: { bg: 0x5a7a58, sky: 0xe8f0c0, low: 0x4a6a34, sun: 0xffe8a8, power: 2.2 }, secret: { bg: 0x5a5a2a, sky: 0xfff0a8, low: 0x5a6a30, sun: 0xffe080, power: 2 },
};
const DUST: Partial<Record<RoomType, Tone>> & { combat: Tone } = {
  dark: { bg: 0x1c1a34, sky: 0x9a98d0, low: 0x4a4058, sun: 0xb0b8f0, power: 1.2 }, flood: { bg: 0xa8d0c8, sky: 0xe8fff4, low: 0x8a9a78, sun: 0xfff0d0, power: 2.3 }, sleeper: { bg: 0xc88a78, sky: 0xffd0c8, low: 0x946454, sun: 0xffb088, power: 2.2 }, hoard: { bg: 0xf0d080, sky: 0xfff0b0, low: 0xb08a48, sun: 0xffe090, power: 2.5 },
  combat: { bg: 0xe8cf98, sky: 0xfff0d0, low: 0xb08a58, sun: 0xfff2d0, power: 2.5 }, elite: { bg: 0xe09a68, sky: 0xffd8b8, low: 0xa06a48, sun: 0xffc890, power: 2.4 },
  boss: { bg: 0x8a5a78, sky: 0xf0c0d0, low: 0x8a5a48, sun: 0xffb070, power: 2.2 }, story: { bg: 0xf2dcae, sky: 0xffffff, low: 0xb89868, sun: 0xfff6dc, power: 2.4 }, secret: { bg: 0xf0d080, sky: 0xfff0b0, low: 0xb08a48, sun: 0xffe090, power: 2.5 },
};
export const box = (w: number, h: number, d: number, x: number, y: number, z: number) => new T.BoxGeometry(w, h, d).translate(x, y, z);
export const place = (bits: Bit[], x: number, z: number, rot = 0, s = 1, y = 0): Bit[] => bits.map(([g, c, w]) => [g.scale(s, s, s).rotateY(rot).translate(x, y, z), c, w]);
export const mesh = (bits: Bit[]) => { const m = new T.Mesh(join(bits, 'rock'), VERTEX); m.castShadow = m.receiveShadow = true; m.customDepthMaterial = swayDepth; m.userData.own = true; return m; };

function floor(room: Room, q: number, r: Rng, wood: boolean) {
  const w = room.hw * 2 + 34, d = room.hd * 2 + 34, g = new T.PlaneGeometry(w, d, 62, 70).rotateX(-HALF), p = g.getAttribute('position'), col = new Float32Array(p.count * 3), c = new T.Color(), soft = layer('relief') ? new Noise(room.run!.seed + room.run!.depth * 7) : undefined;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), z = p.getZ(i), out = Math.max(Math.abs(x) - room.hw, -z - room.hd), n = soft ? soft.sum(x * 0.17, z * 0.17) * 3 - 1.5 : Math.sin(x * 0.9 + q) * 0.5 + Math.sin(z * 0.8 - x * 0.35 + q) * 0.5, trail = Math.abs(x - Math.sin(z * 0.35 + q) * 1.6);
    p.setY(i, out > 0.4 ? Math.min(1.6, (out - 0.4) * (wood ? 0.24 : 0.2)) + n * (soft ? 0.12 + Math.min(0.5, Math.max(0, out - 1) * 0.12) : 0.12) : 0);
    // Rojo: distancia a la senda. Verde: distancia a la arena suelta. Azul: luz. El borde lo dibuja el material, sin escalones.
    if (wood) c.setRGB((trail - 1.5) * 0.7, 2, out > 0 ? 0.74 : 1); else c.setRGB(Math.min(1.4, 1 - out) * 0.5 + n * 0.6, 2, out > 0 ? 1.06 : 1);
    c.b *= 0.96 + r.next() * 0.06; c.toArray(col, i * 3);
  }
  g.setAttribute('color', new T.BufferAttribute(col, 3)); g.computeVertexNormals(); const m = new T.Mesh(g, surface({ soil: wood ? [0x5f9244, 0x3f7238, 0x86704a, 0x5e4a30, 0x86704a] : [0xe0c48a, 0xc9a566, 0xd6b87c, 0xbf9a5e, 0xe6cc94], dunes: !wood })); m.receiveShadow = true; m.userData.own = true; return m;
}
/** Tronco enorme, sin copa sobre la pelea para no tapar nada. */
export const trunk = (r: Rng, k: number, h = 3.4): Bit[] => [[new T.CylinderGeometry(k * 0.72, k, h, 9).translate(0, h / 2, 0), 0x6a4c36], [new T.CylinderGeometry(k * 0.6, k * 0.6, 0.06, 9).translate(0, h, 0), 0xd2ac78], [new T.IcosahedronGeometry(k * 0.75, 0).scale(1, 0.35, 1).translate(k * 0.3, h * 0.62, k * 0.55), 0x7aa24e], ...[0, 1, 2, 3, 4].map((j): Bit => { const a = j * 1.257 + r.next(); return [new T.ConeGeometry(k * 0.34, k * 1.7, 5).rotateX(HALF * 0.86).translate(0, 0.16, k * 1.05).rotateY(a), 0x5a402e]; }), [new T.ConeGeometry(k * 0.16, k * 1.4, 5).rotateZ(-0.9).translate(k * 1.05, h * 0.8, 0).rotateY(r.next() * 6), 0x6a4c36]];
const COLS = [0xead6a6, 0xe0c890, 0xd8bd84];
export const pillar = (r: Rng, k: number, h = 3.5): Bit[] => [[box(k * 2.3, 0.28, k * 2.3, 0, 0.14, 0), 0xc4a670], ...Array.from({ length: Math.ceil(h / 0.8) }, (_, j): Bit => [new T.CylinderGeometry(k * 0.84, k * 0.88, 0.78, 10).rotateY(j).translate(r.range(-0.03, 0.03), 0.67 + j * 0.8, r.range(-0.03, 0.03)), COLS[r.int(3)]]), [box(k * 2.2, 0.3, k * 2.2, 0, 0.42 + Math.ceil(h / 0.8) * 0.8, 0), 0xf4e4b8]];
/** Muro de sillares, más bajo cuanto más roto. */
export function wall(r: Rng, a: number, c: number, h: number, bits: Bit[], at: (v: number) => [number, number, number]) {
  for (let v = a; v < c - 0.2;) { const w = Math.min(c - v, r.range(1, 1.7)), top = Math.max(1, Math.round((h * (0.55 + r.next() * 0.6)) / 0.62)), [x, z, rot] = at(v + w / 2); for (let j = 0; j < top; j++) bits.push(...place([[new T.BoxGeometry(w - 0.04, 0.6, 0.9 + r.range(-0.06, 0.06)), COLS[r.int(3)]]], x, z, rot, 1, 0.3 + j * 0.62)); v += w; }
}
export function wilderness(room: Room): Place {
  const wood = room.place === 'forest', s = room.run!, r = new Rng(s.seed + s.depth * 13 + (room.type === 'secret' ? 7 : 0)), b = new Batch(), { hw, hd } = room, group = new T.Group(), marks: Place['marks'] = new Map(), bits: Bit[] = [], t = (wood ? WOOD : DUST)[room.type] ?? (wood ? WOOD : DUST).combat;
  const doors = room.type === 'boss' ? [] : s.next.length === 1 ? [0] : [-3.5, 3.5], crack = room.uses.find(u => u.kind === 'crack'), lights: Place['lights'] = [];
  const shift = r.next() * 9; group.add(floor(room, shift, r, wood)); const by = (x: number, z: number, m: number) => !!crack && Math.hypot(crack.x - x, crack.z - z) < m;
  if (wood) {
    // Paredes de árboles: troncos en primera fila y copas detrás.
    const tree = (x: number, z: number, k: number, y = 0) => b.add('aldea', r.next() < 0.5 ? 'tree_single_A' : 'tree_single_B', x, z, { s: k, rot: r.next() * 6, y, tint: [0xffffff, 0xd8f0c0, 0xb8dcb8][r.int(3)] });
    for (let z = -hd - 1; z < hd + 5; z += 1.5) for (const q of [-1, 1]) { const x = q * (hw + 1.3 + r.next() * 0.6); if (!by(x, z, 2.2)) tree(x, z, 2.7 + r.next() * 1.2); tree(q * (hw + 3.4 + r.next()), z + r.next(), 4.6 + r.next() * 1.6, 0.4); tree(q * (hw + 6.4 + r.next() * 2), z + r.next(), 6.5 + r.next() * 2, 0.9); }
    for (let x = -hw - 1; x < hw + 2; x += 1.4) { if (!doors.some(d => Math.abs(d - x) < 1.9)) tree(x, -hd - 1.1 - r.next() * 0.5, 3.6 + r.next() * 1.5); tree(x, -hd - 3.4 - r.next() * 2, 8 + r.next() * 3, 0.5); }
    for (let k = 0; k < 16; k++) { const q = r.next() < 0.5 ? -1 : 1, z = r.range(-hd + 0.6, hd - 0.6), x = q * (hw - 0.1); if (by(x, z, 2)) continue; b.add('aldea', 'rock_single_' + 'ABCD'[r.int(4)], x, z, { s: 3 + r.next() * 2, rot: r.next() * 6, tint: 0xa8c8a8 }); }
    // Setas y helechos pegados al borde.
    for (let k = 0; k < 22; k++) { const q = r.next() < 0.5 ? -1 : 1, x = q * r.range(hw - 1.1, hw + 0.2), z = r.range(-hd + 0.5, hd - 0.4); if (by(x, z, 1.6)) continue; bits.push(...place(k % 3 ? [0, 1, 2, 3, 4].map((j): Bit => [new T.ConeGeometry(0.09, 0.62, 3).translate(0, 0.31, 0).rotateX(0.75).rotateY(j * 1.257), j % 2 ? 0x5f9a48 : 0x7ab458, 0.13]) : [[new T.CylinderGeometry(0.07, 0.09, 0.3, 6).translate(0, 0.15, 0), 0xf0e4c8], [new T.SphereGeometry(0.2, 8, 4, 0, TAU, 0, 1.6).translate(0, 0.27, 0), k % 2 ? 0xd85a4a : 0x58b8c0, 0.03]], x, z, r.next() * 6, 0.8 + r.next() * 0.6)); }
    for (const d of doors) for (const q of [-1, 1]) bits.push(...place(trunk(r, 0.42, 3.5), d + q * 1.6, -hd - 0.5), ...place([[new T.CylinderGeometry(0.16, 0.26, 2.2, 6).rotateZ(q * 1.05).translate(-q * 0.85, 0, 0), 0x6a4c36], [new T.IcosahedronGeometry(0.55, 0).scale(1.3, 0.6, 1), 0x6f9a48]], d + q * 1.45, -hd - 0.5, 0, 1, 3.8));
  } else {
    const back = (v: number): [number, number, number] => [v, -hd - 0.5, 0]; let from = -hw - 0.6;
    for (const d of doors) { wall(r, from, d - 1.7, 2.9, bits, back); from = d + 1.7; for (const q of [-1, 1]) bits.push(...place(pillar(r, 0.42, 3), d + q * 1.45, -hd - 0.5)); bits.push([box(4.2, 0.55, 1.1, d, 4, -hd - 0.5), 0xf4e4b8], [box(3.6, 0.3, 0.9, d, 4.42, -hd - 0.5), 0xd8bd84]); }
    wall(r, from, hw + 0.6, 2.9, bits, back);
    for (const q of [-1, 1]) { const at = (v: number): [number, number, number] => [q * (hw + 0.5), v, HALF]; if (crack && Math.sign(crack.x) === q) { wall(r, -hd, crack.z - 1, 2, bits, at); wall(r, crack.z + 1, hd + 4, 2, bits, at); } else wall(r, -hd, hd + 4, 2, bits, at); }
    // Fuera, columnas sueltas y dunas; dentro, trozos caídos junto al muro.
    for (let k = 0; k < 9; k++) { const q = k % 2 ? 1 : -1, x = q * r.range(hw + 3, hw + 10), z = r.range(-hd - 6, hd); bits.push(...place(pillar(r, 0.5 + r.next() * 0.3, r.range(1.4, 5)), x, z, r.next() * 6, 1, 0.8)); }
    for (let k = 0; k < 8; k++) { const x = -hw + k * (hw * 2 / 7) + r.range(-1, 1), z = -hd - r.range(4, 10); bits.push(...place(pillar(r, 0.7, r.range(2, 6)), x, z, r.next() * 6, 1, 1)); }
    for (let k = 0; k < 12; k++) { const q = r.next() < 0.5 ? -1 : 1, x = q * (hw - 0.35), z = r.range(-hd + 1, hd - 1); if (by(x, z, 2)) continue; bits.push(...place(k % 3 ? [[new T.DodecahedronGeometry(0.34, 0), COLS[r.int(3)]], [new T.DodecahedronGeometry(0.22, 0).translate(0.35, -0.1, 0.2), 0xc4a670]] : [[new T.CylinderGeometry(0.38, 0.38, 1.1, 10).rotateZ(HALF), COLS[r.int(3)]]], x, z, r.next() * 6, 1, 0.24)); }
    // Hierba seca entre las losas.
    for (let k = 0; k < 18; k++) bits.push(...place([0, 1, 2].map((j): Bit => [new T.ConeGeometry(0.04, 0.4, 3).translate(0, 0.2, 0).rotateX(0.4).rotateY(j * 2.1), 0xb8a050, 0.12]), r.range(-hw + 0.4, hw - 0.4), r.range(-hd + 0.4, hd - 0.4), r.next() * 6));
    for (let x = -hw + 0.9; x < hw; x += 1.8) for (let z = -hd + 0.9; z < hd; z += 1.8) if (r.next() < 0.5) bits.push([box(1.66, 0.04, 1.66, x, 0.012, z), r.next() < 0.5 ? 0xe8d29c : 0xd6b87e]);
  }
  if (crack) { const g = glow(0xffd76a, 1.8, 0.4); g.position.set(Math.sign(crack.x) * (hw - 0.1), 1.3, crack.z); group.add(g); marks.set(crack.id, g); bits.push(...place(wood ? [[new T.IcosahedronGeometry(0.9, 0).scale(0.6, 1.3, 1.2), 0x5a402e], [new T.IcosahedronGeometry(0.5, 0).scale(0.5, 1.2, 0.8).translate(-Math.sign(crack.x) * 0.45, 0, 0), 0x1a1410]] : [[box(0.7, 1.9, 0.9, 0, 0, -0.52), 0xc4a670], [box(0.7, 1.7, 0.9, 0, -0.1, 0.52), 0xb8986a]], Math.sign(crack.x) * (hw + 0.45), crack.z, 0, 1, 1)); }

  // Obstáculos. En la sala del jefe las columnas van sueltas porque algunas caen.
  const loose: { o: Obstacle; m: T.Mesh; t: number }[] = [];
  for (const o of room.obstacles) { if (!('r' in o)) continue; const heart = room.sun && !o.x && !o.z; if (heart || !room.solid.has(o)) continue; const one = wood ? trunk(r, o.r) : pillar(r, o.r, r.range(2.6, 3.6)); if (!wood && room.type === 'boss') { const m = mesh(one); m.position.set(o.x, 0, o.z); group.add(m); loose.push({ o, m, t: 0 }); } else bits.push(...place(one, o.x, o.z, r.next() * 6)); }
  if (room.type === 'story') { if (wood) { b.add('mazmorra', 'table_medium', -1.9, -2.6, { s: 0.8 }).add('aldea', 'tent', 3.2, -4.6, { s: 6, rot: -0.5 }).add('aldea', 'resource_lumber', -3.4, -3.4, { s: 3 }); } else { bits.push([box(3.4, 2.4, 0.5, -2.6, 1.2, -3.9), 0xead6a6]); for (let k = 0; k < 12; k++) bits.push([box(0.5, 0.1, 0.06, -3.9 + (k % 4) * 0.86, 0.6 + Math.floor(k / 4) * 0.62, -3.62), 0x9a7a4a]); b.add('aldea', 'resource_stone', 2.8, -3.4, { s: 3.4 }).add('aldea', 'wheelbarrow', 3.6, -1.8, { s: 4, rot: 0.7 }); } }
  if (room.type === 'merchant' || room.type === 'story' || room.type === 'shrine') for (const q of [-1, 1]) { bits.push([new T.CylinderGeometry(0.06, 0.08, 2.4, 6).translate(q * 4.6, 1.2, -4.4), 0x5a402e], [new T.CylinderGeometry(0.2, 0.16, 0.36, 6).translate(q * 4.6, 2.5, -4.4), 0xffe0a0]); const g = glow(0xffc870, 2.6, wood ? 0.7 : 0.3); g.position.set(q * 4.6, 2.5, -4.4); group.add(g); lights.push([q * 4.6, 2.5, -4.2, 0xffc070]); }
  // Aire y hierba: en el Bosque, hojas y luciérnagas; en las Ruinas, arena que corre.
  const air = new Motes(s.depth + 11), fire = new Flames(), bend = (z: number) => Math.sin(z * 0.35 + shift) * 1.6; for (const l of lights) fire.put(l[0], l[1] - 0.18, l[2] - 0.2, 0.34, 0xffa040); for (const w of b.wicks) fire.put(w.x, w.y, w.z, 0.2, 0xffa040);
  if (wood) { air.put('leaf', 30, [-hw - 2, hw, 3, 6, -hd, hd], { life: 7, size: 0.2, color: [0x9ac850, 0xd0b050, 0xc87a3a], vel: [0.5, -0.65, 0.2], wander: 0.6 }).put('fly', 40, [-hw - 2, hw + 2, 0.5, 3.2, -hd - 1, hd + 1], { life: 7, size: 0.26, color: [0xe8ff90, 0xb8ff80], vel: [0.1, 0.05, 0.08], wander: 0.7 }).put('dust', 34, [-hw, hw, 0.5, 4, -hd, hd], { life: 9, size: 0.08, color: [0xfff0b0], vel: [0.08, 0.05, 0.03], wander: 0.5 });
    group.add(turf(s.seed + s.depth, 1500, [-hw - 1.5, hw + 1.5, -hd - 1, hd + 3], (x, z, q) => { if (Math.abs(x - bend(z)) < 1.6 + q.next() * 0.8) return undefined; const edge = Math.abs(x) > hw - 1.2; return { color: [0x5f9a44, 0x74ac4c, 0x4f8a48][q.int(3)], h: edge ? 0.4 + q.next() * 0.25 : 0.16 + q.next() * 0.14, y: Math.abs(x) > hw + 0.4 ? 0.1 : 0, flower: q.next() < 0.03 ? [0xf0e8ff, 0x9ad8ff][q.int(2)] : undefined }; })); }
  else { air.put('sand', 60, [-hw - 6, hw, 0.12, 1.6, -hd - 2, hd + 2], { life: 2.6, size: 0.95, color: [0xffe8b8, 0xf0c888], vel: [3.4, 0.12, 0.9], wander: 0.25 }).put('dust', 46, [-hw, hw, 0.4, 4, -hd, hd], { life: 8, size: 0.09, color: [0xfff0c8], vel: [0.5, 0.06, 0.15], wander: 0.4 });
    group.add(turf(s.seed + s.depth, 420, [-hw - 1, hw + 1, -hd - 1, hd + 2], (x, _z, q) => q.next() < (Math.abs(x) > hw - 1.6 ? 0.9 : 0.35) ? { color: [0xc0a850, 0xa89848, 0xd0b868][q.int(3)], h: 0.2 + q.next() * 0.24 } : undefined)); }
  // Rayos: en el Bosque entran entre las copas, en las Ruinas cruzan los huecos del muro.
  const rays = new Shafts(); for (let k = 0; k < (wood ? 9 : 6); k++) { const q = k % 2 ? 1 : -1, x = q * r.range(hw * 0.35, hw + 0.8), z = -hd + (k + 0.5) * (hd * 2 + 2) / (wood ? 9 : 6); if (wood) { rays.put([x - 3.4, 8, z - 2.2], [x, 0.05, z], 0.7 + r.next() * 0.9, k % 3 ? 0xf4f0a0 : 0xc8f0a0, 0.12); air.put('fly', 4, [x - 2, x + 0.3, 0.3, 3.4, z - 1.2, z + 0.3], { life: 8, size: 0.1, color: [0xfff4b0], vel: [0.03, -0.04, 0.02], wander: 0.3 }); } else rays.put([x + 3.6, 7, z - 3.4], [x, 0.05, z], 1.2 + r.next() * 1.2, 0xffdf9c, 0.12); }
  // Entre los troncos del fondo y de los lados, haces largos que dejan ver el aire.
  if (wood && layer('fog')) for (let k = 0; k < 6; k++) { const q = k % 2 ? 1 : -1, z = -hd + 1 + k * hd * 0.32; rays.put([q * (hw + 4.5), 7.5, z - 3], [q * (hw - 1.6), 0.1, z + 0.6], 1 + (k % 3) * 0.35, 0xf0f4b8, 0.1); }
  for (const d of doors) rays.put([d, 2.9, -hd - 0.6], [d, 0.05, -hd + 3], 1.3, wood ? 0xe8f0a0 : 0xffe0a0, 0.18);
  group.add(rays.build());
  const stones = massif(room); if (stones) group.add(stones); const wet = flood(room, group, b);
  if (room.solid.size) group.add(anchors([...room.solid].flatMap((o): [number, number, number][] => 'r' in o ? [[o.x, o.z, o.r * 2.5]] : []), 0.045));
  group.add(reflectable(mesh(bits)), reflectable(b.build()), air.build(), fire.build());

  const ticks = [wet, lamps(room, group, lights), thorns(room, group), sun(room, group, t.power)];
  return { group, bg: t.bg, fog: wood ? [24, 46] : [30, 62], hemi: [t.sky, t.low, wood ? 1.9 : 1.75], sun: [t.sun, t.power, wood ? new T.Vector3(-7, 11, 5) : new T.Vector3(6, 14, 7)], hero: [0xffe6c0, room.lamps.length ? 18 : wood ? 9 : 0], lights, marks, sky: wood ? [0.42, 0.9] : [0.24, 1.5], mirror: () => room.tide && room.tide.level > 0.01 ? room.tide.level * (FLOOD + 0.3) - 0.3 : wood ? 0 : undefined, tick: (now, dt) => {
    for (const f of ticks) f(now, dt);
    for (const c of loose) if (c.t || !room.obstacles.includes(c.o)) { c.t += dt; const k = Math.min(1, c.t / 0.8); c.m.rotation.x = -k * k * 1.5; c.m.position.y = -Math.max(0, c.t - 1.4) * 1.4; if (c.t > 3) c.m.visible = false; }
  } };
}
type Tick = (t: number, dt: number) => void;
/** Mata de zarzas de radio uno. */
export const bramble = (): Bit[] => { const r = new Rng(3); return [...Array.from({ length: 7 }, (_, k): Bit => { const a = k * 0.898; return [new T.TorusGeometry(0.42, 0.05, 4, 8, 3.1).rotateY(a).translate(Math.sin(a * 2.2) * 0.42, 0, Math.cos(a * 2.2) * 0.42), k % 2 ? 0x4a5a2c : 0x5f3f34]; }), ...Array.from({ length: 22 }, (_, k): Bit => { const a = k * 2.4, d = 0.2 + (k % 5) * 0.17; return [new T.ConeGeometry(0.05, 0.3, 4).translate(0, 0.15, 0).rotateX(r.range(-0.7, 0.7)).rotateZ(r.range(-0.7, 0.7)).translate(Math.sin(a) * d, 0.12 + (k % 3) * 0.12, Math.cos(a) * d), 0xe0b890]; }), ...Array.from({ length: 9 }, (_, k): Bit => [new T.OctahedronGeometry(0.11, 0).scale(1.4, 0.4, 0.8).rotateY(k).translate(Math.sin(k * 1.7) * 0.6, 0.3 + (k % 3) * 0.1, Math.cos(k * 1.7) * 0.6), k % 4 ? 0x7ab04a : 0xd84a68])]; };
function thorns(room: Room, group: T.Group): Tick {
  if (!room.thorns) return () => {};
  const body = new T.InstancedMesh(join(bramble(), 'rock'), THORN, MAX_PATCHES), ring = new T.InstancedMesh(new T.RingGeometry(0.86, 1, 28).rotateX(-HALF), new T.MeshBasicMaterial({ color: 0xff6a4a, transparent: true, opacity: 0.85, depthWrite: false, fog: false }), MAX_PATCHES); body.castShadow = true; for (const m of [body, ring]) { m.frustumCulled = false; m.count = 0; m.userData.own = true; } ring.renderOrder = 2; group.add(body, ring);
  const M = new T.Matrix4(), q = new T.Quaternion(), up = new T.Vector3(0, 1, 0), v = new T.Vector3(), s = new T.Vector3();
  return t => { let n = 0; for (const p of room.thorns!.list) { const grown = p.t >= 0 ? Math.min(1, 0.45 + p.t * 5) * Math.min(1, (p.life - p.t) * 2.5) : 0.12 + 0.2 * Math.max(0, 1 + p.t / SPROUT); body.setMatrixAt(n, M.compose(v.set(p.x, 0, p.z), q.setFromAxisAngle(up, p.id * 2.1), s.set(p.r, Math.max(0.05, grown) * 1.5 * (1 + Math.sin(t * 3 + p.id) * 0.03), p.r))); ring.setMatrixAt(n++, M.compose(v.set(p.x, 0.06, p.z), q.identity(), s.setScalar(p.t < 0 ? p.r * Math.max(0.2, 1 + p.t / SPROUT) : p.r))); } body.count = ring.count = n; body.instanceMatrix.needsUpdate = ring.instanceMatrix.needsUpdate = true; };
}
/** Obelisco y su rayo. */
function sun(room: Room, group: T.Group, _power: number): Tick {
  if (!room.sun) return () => {}; const s = room.sun;
  const stone = mesh([[box(1.7, 0.4, 1.7, 0, 0.2, 0), 0xc4a670], [box(1.35, 0.3, 1.35, 0, 0.55, 0), 0xf4e4b8], [new T.CylinderGeometry(0.42, 0.72, 3.6, 4).rotateY(Math.PI / 4).translate(0, 2.4, 0), 0xead6a6], [new T.ConeGeometry(0.42, 0.7, 4).rotateY(Math.PI / 4).translate(0, 4.55, 0), 0xffcf50], ...[1.4, 2.2, 3].flatMap((y): Bit[] => [0, HALF].map((a): Bit => [new T.BoxGeometry(0.34, 0.1, 1.28 - (y - 1) * 0.16).translate(0, y, 0).rotateY(a), 0xb08a50]))]); stone.position.set(s.x, 0, s.z);
  // Delante del jefe es bajo, para no taparlo.
  const low = room.type === 'boss' ? 0.5 : 1; stone.scale.y = low;
  const halo = glow(0xffd060, 3, 0.6); halo.position.set(s.x, 4.5 * low, s.z); group.add(stone, halo);
  const flat = new T.PlaneGeometry(1, 1).rotateX(-HALF).translate(0, 0, 0.5), tall = new T.PlaneGeometry(1, 1).rotateY(-HALF).translate(0, 0.5, 0.5);
  const rays = [0, 1].map(() => { const g = new T.Group(), hot = new T.Mesh(flat, new T.MeshBasicMaterial({ color: 0xff7a20, transparent: true, opacity: 0.8, depthWrite: false, fog: false })), core = new T.Mesh(flat, new T.MeshBasicMaterial({ color: 0xfff2b0, transparent: true, opacity: 0.95, depthWrite: false, fog: false })), veil = new T.Mesh(tall, new T.MeshBasicMaterial({ color: 0xffb040, transparent: true, opacity: 0.35, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide, forceSinglePass: true, fog: false })); core.position.y = 0.01; hot.renderOrder = core.renderOrder = 2; for (const m of [hot, core, veil]) m.userData.own = true; g.add(hot, core, veil); g.position.set(s.x, 0.12, s.z); g.visible = false; group.add(g); return g; });
  return t => {
    const on = s.phase === 'sweep', warn = s.phase === 'warn', beams = s.beams; halo.scale.setScalar(on ? 6.5 + Math.sin(t * 20) * 0.5 : warn ? 3 + s.t * 2.4 : 2.6 + Math.sin(t * 2) * 0.3);
    rays.forEach((g, k) => { const a = beams[k]; g.visible = a !== undefined; if (a === undefined) return; const l = room.ray(a), w = on ? 0.72 : 0.16 + Math.abs(Math.sin(t * 9)) * 0.1; g.rotation.y = a; g.children[0].scale.set(w, 1, l); g.children[1].scale.set(w * 0.4, 1, l); g.children[2].scale.set(1, on ? 1.7 : 0.01, l); g.children[1].visible = g.children[2].visible = on; });
  };
}
/** Los macizos que dan forma a la sala, con la piedra de cada zona. Bajos por delante para no tapar la pelea. */
const ROCK: Record<Room['place'], { c: number[]; top: number }> = { crypt: { c: [0x7d7896, 0x6c6786, 0x8d88a6], top: 0x9d98b6 }, forest: { c: [0x6a6a5a, 0x5a5c4c, 0x7a7866], top: 0x5f8f44 }, mines: { c: [0x5c686c, 0x4c585e, 0x6d7a7c], top: 0x7f8f90 }, ruins: { c: [0xead6a6, 0xe0c890, 0xd0b27a], top: 0xf4e4b8 }, palace: { c: [0x6a5880, 0x5c4a72, 0x7a688f], top: 0xb8892f } };
export function massif(room: Room): T.Mesh | undefined {
  if (!room.walls.size) return; const r = new Rng(room.run!.seed + 41), { c, top } = ROCK[room.place], bits: Bit[] = [], soft = layer('relief') ? new Noise(room.run!.seed + 41) : undefined;
  for (const o of room.walls) { if (!('hw' in o)) continue; const low = o.z > 2 ? 0.8 : 1.35, nx = Math.max(1, Math.round(o.hw * 2 / 1.15)), nz = Math.max(1, Math.round(o.hd * 2 / 1.15)), w = o.hw * 2 / nx, l = o.hd * 2 / nz;
    for (let i = 0; i < nx; i++) for (let k = 0; k < nz; k++) { const x = o.x - o.hw + w * (i + 0.5), z = o.z - o.hd + l * (k + 0.5), h = low * (soft ? 0.74 + 0.5 * soft.sum(x * 0.45, z * 0.45, 3) + r.range(0, 0.12) : r.range(0.82, 1.25)); bits.push([box(w - 0.03, h, l - 0.03, x, h / 2, z), c[r.int(3)]], [box(w - 0.14, 0.1, l - 0.14, x, h + 0.04, z), room.place === 'forest' || room.place === 'palace' ? top : r.next() < 0.5 ? top : c[2]]); if (r.next() < 0.3) bits.push(...place(room.place === 'forest' ? [[new T.IcosahedronGeometry(0.42, 0).scale(1, 0.7, 1), 0x6f9a48, 0.05]] : [[new T.DodecahedronGeometry(0.26, 0), c[r.int(3)]]], x, z, r.next() * 6, 1, h + 0.2)); } }
  return mesh(bits);
}
/** Faroles de pie: apagados hasta que alguien se acerca. Cada uno enciende su propia llama y pasa a alumbrar la sala. */
export function lamps(room: Room, group: T.Group, lights: Place['lights']): Tick {
  if (!room.lamps.length) return () => {}; const all = room.lamps.map(o => { const post = mesh(place([[new T.CylinderGeometry(0.34, 0.44, 0.2, 8).translate(0, 0.1, 0), 0x5a5668], [new T.CylinderGeometry(0.09, 0.13, 1.1, 7).translate(0, 0.7, 0), 0x6a5a48], [new T.CylinderGeometry(0.46, 0.2, 0.36, 8).translate(0, 1.38, 0), 0x7a6a58], [new T.CylinderGeometry(0.36, 0.36, 0.05, 8).translate(0, 1.55, 0), 0x2a2028]], o.x, o.z)), fire = new Flames().put(o.x, 1.5, o.z, 0.95, 0xffa040), flame = fire.build(), halo = glow(0xffb050, 5, 0.7), ring = new T.Mesh(new T.RingGeometry(1.12, 1.24, 32).rotateX(-HALF), new T.MeshBasicMaterial({ color: 0xffd890, transparent: true, opacity: 0.5, depthWrite: false, fog: false })); halo.position.set(o.x, 1.9, o.z); ring.position.set(o.x, 0.08, o.z); ring.renderOrder = 2; ring.userData.own = true; fire.on.value = 0; group.add(post, flame, halo, ring); return { o, fire, halo, ring, k: 0 }; });
  return (t, dt) => { for (const a of all) { if (a.o.lit && !a.k) lights.push([a.o.x, 2.6, a.o.z, 0xffb050, 1]); a.k += ((a.o.lit ? 1 : 0) - a.k) * Math.min(1, dt * 6); if (a.o.lit) a.k = Math.max(a.k, 0.01); a.fire.on.value = a.k; a.halo.visible = a.k > 0.005; a.halo.scale.setScalar(5 * a.k * (1 + Math.sin(t * 9 + a.o.x) * 0.04)); (a.ring.material as T.MeshBasicMaterial).opacity = (1 - a.k) * (0.45 + 0.25 * Math.sin(t * 3 + a.o.z)); } };
}
/** Placas de pinchos y sarcófagos de las salas nuevas de la Cripta. */
export function vault(room: Room, group: T.Group, tint: number): Tick {
  const bits: Bit[] = []; for (const o of room.obstacles) if ('hw' in o && !room.walls.has(o)) { const long = o.hd > o.hw, w = (long ? o.hw : o.hd) * 2, l = (long ? o.hd : o.hw) * 2; bits.push(...place([[box(w, 0.2, l, 0, 0.1, 0), 0x5d5870], [box(w * 0.86, 0.75, l * 0.92, 0, 0.55, 0), 0x857f9c], [box(w * 0.98, 0.18, l, 0, 1, 0), 0xa29cba], [box(w * 0.5, 0.12, l * 0.72, 0, 1.14, 0), 0x857f9c], [box(w * 0.14, 0.06, l * 0.5, 0, 1.22, 0), 0xc9a94a], [box(w * 0.4, 0.06, w * 0.14, 0, 1.22, -l * 0.12), 0xc9a94a]], o.x, o.z, long ? 0 : HALF)); }
  if (bits.length) { const m = mesh(bits); m.material = surface({ flat: true, color: tint }); group.add(m); }
  const s = room.spikes; if (!s) return () => {}; const n = s.cells.length;
  const holes = Array.from({ length: 9 }, (_, k) => [(k % 3 - 1) * 0.56, (Math.floor(k / 3) - 1) * 0.56]);
  const plate = mesh(s.cells.flatMap((c): Bit[] => [[box(PLATE * 2, 0.08, PLATE * 2, c.x, 0.06, c.z), 0x4a4458], [box(PLATE * 2 - 0.2, 0.1, PLATE * 2 - 0.2, c.x, 0.06, c.z), 0x6a6480], ...holes.map(([x, z]): Bit => [new T.CylinderGeometry(0.12, 0.12, 0.02, 6).translate(c.x + x, 0.115, c.z + z), 0x17121f])]));
  const spike = mergeGeometries(holes.map(([x, z]) => new T.ConeGeometry(0.1, 1, 5).translate(x, 0.5, z))), up = new T.InstancedMesh(spike, surface({ color: 0xd0d8e8, flat: true, tint: false, kind: KIND.metal, clear: true }), n), rim = new T.Shape([[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => new T.Vector2(a * PLATE, b * PLATE))); rim.holes.push(new T.Path([[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => new T.Vector2(a * (PLATE - 0.14), b * (PLATE - 0.14)))));
  const edge = new T.InstancedMesh(new T.ShapeGeometry(rim).rotateX(-HALF), new T.MeshBasicMaterial({ transparent: true, depthWrite: false, fog: false }), n); edge.renderOrder = 2; edge.name = 'aviso'; for (const m of [up, edge]) { m.frustumCulled = false; m.userData.own = true; } up.castShadow = true; plate.material = TRAP; group.add(plate, up, edge);
  const M = new T.Matrix4(), c = new T.Color(), rise = s.cells.map(() => -1);
  return (t, dt) => { edge.renderOrder = room.dark ? ABOVE : 2; s.cells.forEach((q, k) => { const mine = q.g === s.turn, want = mine && s.phase === 'up' ? 0.05 : mine && s.phase === 'warn' ? -0.82 : -1.05; rise[k] += (want - rise[k]) * Math.min(1, dt * (want > 0 ? 30 : 8)); up.setMatrixAt(k, M.makeTranslation(q.x, rise[k], q.z)); const show = room.dark && !(mine && s.phase !== 'rest') ? 0 : 1; edge.setMatrixAt(k, M.makeScale(show, 1, show).setPosition(q.x, 0.14, q.z)); edge.setColorAt(k, c.set(mine && s.phase !== 'rest' ? 0xff4a30 : 0x3a3448).multiplyScalar(mine && s.phase === 'warn' ? 0.6 + Math.abs(Math.sin(t * 10)) * 0.4 : 1)); }); up.instanceMatrix.needsUpdate = edge.instanceMatrix.needsUpdate = true; if (edge.instanceColor) edge.instanceColor.needsUpdate = true; };
}
/** Piedra de camino: la misma en las cinco zonas. */
export function waystone(): T.Object3D { const g = new T.Group(), m = mesh([[new T.CylinderGeometry(0.85, 0.95, 0.24, 8).translate(0, 0.12, 0), 0x6a6878], [new T.CylinderGeometry(0.28, 0.46, 2.3, 5).translate(0, 1.35, 0), 0x8f8ca0], [new T.DodecahedronGeometry(0.34, 0).translate(0, 2.55, 0), 0x8f8ca0], ...[0.8, 1.3, 1.8].map((y): Bit => [box(0.3, 0.1, 0.1, 0, y, 0.42 - y * 0.06), 0xc8ffa8])]), l = glow(0xb8ff90, 2.6, 0.6); l.position.set(0, 1.5, 0.4); g.add(m, l); return g; }
/** Entradas del Bosque y de las Ruinas vistas desde la aldea. */
export function gateways(forest: boolean, ruins: boolean, at: { forest: [number, number]; ruins: [number, number] }): T.Object3D {
  const r = new Rng(9), bits: Bit[] = [], [fx, fz] = at.forest, [rx, rz] = at.ruins;
  for (const q of [-1, 1]) bits.push(...place(trunk(r, 0.4, 3.3), fx - 1.3, fz + q * 1.7), ...place([[new T.CylinderGeometry(0.14, 0.24, 2.3, 6).rotateX(-q * 1.05).translate(0, 0, -q * 0.9), 0x6a4c36], [new T.IcosahedronGeometry(0.6, 0).scale(0.8, 0.6, 1.4), 0x6f9a48]], fx - 1.3, fz + q * 1.55, 0, 1, 3.6), ...place(pillar(r, 0.42, 3), rx + 0.4 + q * 1.5, rz - 1.4));
  if (ruins) bits.push([box(4.4, 0.5, 1, rx + 0.4, 4, rz - 1.4), 0xf4e4b8]); else for (let k = 0; k < 5; k++) bits.push(...place([[new T.IcosahedronGeometry(0.85, 0), k % 2 ? 0x5a8a40 : 0x6f9a48]], rx - 0.6 + k * 0.55, rz - 1.3 + (k % 2) * 0.4, k, 1, 0.55 + (k % 3) * 0.5));
  if (!forest) for (let k = 0; k < 4; k++) bits.push(...place(bramble(), fx - 1.3 + (k % 2) * 0.4, fz - 1.2 + k * 0.8, k, 1.3));
  return mesh(bits);
}
