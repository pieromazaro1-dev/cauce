import * as T from 'three';
import { Noise } from '../core/noise';
import type { Profile } from '../core/profile';
import { REGIONS, cutOpen, edge, trod, type Region } from '../core/region';
import { Rng } from '../core/rng';
import type { Room } from '../core/room';
import type { ZoneId } from '../core/run';
import { Flames, Motes, Shafts, flowing, turf, waterMat } from './alive';
import { Batch, prop } from './assets';
import { layer } from './capas';
import { anchors, glow } from './fx';
import { reflectable } from './mirror';
import type { Place } from './places';
import { LIT, surface } from './surface';
import { beatenZone } from '../core/tales';
import { shoal } from './fish';
import type { Bit } from './tools';
import { box, bramble, mesh, pillar, place, trunk, wall } from './wild';

/** Exteriores entre la aldea y las mazmorras. Lo que no se anda está tapado a la vista: ningún muro invisible. */
const HALF = Math.PI / 2;
interface Kit { b: Batch; bits: Bit[]; r: Rng }
interface Look {
  /** Hierba clara y oscura, camino claro y oscuro, arena. */
  soil: [number, number, number, number, number]; dunes?: boolean; rise: number;
  bg: number; fog: [number, number]; hemi: [number, number, number]; sun: [number, number, [number, number, number]];
  /** Lo alto, de `s` de altura, y lo bajo, que no tapa el camino. */
  tall: (k: Kit, x: number, z: number, s: number, out: number) => void; low: (k: Kit, x: number, z: number) => void;
  /** Puerta de la mazmorra, mirando hacia `a`. */
  gate: (k: Kit, x: number, z: number, a: number) => void; glow: number;
  tale: (k: Kit, x: number, z: number) => void; bar: (k: Kit, x: number, z: number, a: number, open: boolean) => void;
  grass: number[]; bloom: number[]; blades: number; air: (m: Motes, g: Region) => void; ray: number; water?: [number, number, number];
}
const rock = (k: Kit, x: number, z: number, s: number, tint: number, y = 0) => k.b.add('aldea', 'rock_single_' + 'ABCD'[k.r.int(4)], x, z, { s, rot: k.r.next() * 6, tint, y });
const bush = (k: Kit, x: number, z: number, a: number, b: number) => k.bits.push(...place([[new T.IcosahedronGeometry(0.62, 1).scale(1.15, 0.8, 1), a], [new T.IcosahedronGeometry(0.42, 1).translate(0.5, -0.05, 0.25), b]], x, z, k.r.next() * 6, k.r.range(0.8, 1.15), 0.3));
const log = (c: number, top: number): Bit[] => [[new T.CylinderGeometry(0.5, 0.62, 4.6, 9).rotateX(HALF).translate(0, 0.5, 0), c], [new T.CylinderGeometry(0.5, 0.5, 0.06, 9).rotateX(HALF).translate(0, 0.5, 2.3), top]];
const halves = (c: number): Bit[] => [1.9, -1.9].map((z): Bit => [new T.CylinderGeometry(0.5, 0.6, 1.2, 9).rotateX(HALF).translate(0, 0.45, z), c]);
/** Lo mismo para todas las puertas: se ponen de cara al que llega. */
const turned = (k: Kit, x: number, z: number, a: number, bits: Bit[]) => k.bits.push(...place(bits, x + Math.sin(a) * 1.7, z + Math.cos(a) * 1.7, a));
const pair = (f: (q: number) => Bit[]) => [1, -1].flatMap(f), at = (bits: Bit[], x: number, y: number, z: number): Bit[] => place(bits, x, z, 0, 1, y);
const grave = (k: Kit, x: number, z: number) => k.bits.push(...place(k.r.next() < 0.3 ? [[box(0.16, 1.1, 0.16, 0, 0.55, 0), 0x8a88a0], [box(0.7, 0.16, 0.16, 0, 0.78, 0), 0x8a88a0]] : [[box(0.66, 0.8, 0.2, 0, 0.4, 0), 0x9490ac], [new T.CylinderGeometry(0.33, 0.33, 0.2, 10).rotateX(HALF).translate(0, 0.8, 0), 0x9490ac], [box(0.9, 0.12, 0.44, 0, 0.06, 0), 0x6c6a84]], x, z, k.r.range(-0.35, 0.35), k.r.range(0.9, 1.15)));
const bare = (k: Kit, x: number, z: number, s: number) => k.bits.push(...place([[new T.CylinderGeometry(0.05, 0.16, 1, 6).translate(0, 0.5, 0), 0x4a4250], ...[0, 1, 2, 3].map((j): Bit => [new T.CylinderGeometry(0.014, 0.05, 0.5, 5).translate(0, 0.25, 0).rotateZ(0.85).rotateY(j * 1.7).translate(0, 0.45 + j * 0.13, 0), 0x544a5a])], x, z, k.r.next() * 6, s));
const pine = (k: Kit, x: number, z: number, s: number) => { const t = [0x3f6f78, 0x4a7f86, 0x38626e][k.r.int(3)]; k.bits.push(...place([[new T.CylinderGeometry(0.05, 0.07, 0.24, 5).translate(0, 0.12, 0), 0x5a4636], ...[0, 1, 2].flatMap((j): Bit[] => [[new T.ConeGeometry(0.3 - j * 0.075, 0.4, 7).translate(0, 0.36 + j * 0.24, 0), t], [new T.ConeGeometry(0.215 - j * 0.055, 0.27, 7).translate(0, 0.435 + j * 0.24, 0), 0xf2f8ff]])], x, z, k.r.next() * 6, s)); };
const LOOK: Record<ZoneId, Look> = {
  forest: {
    soil: [0x6fa64c, 0x4b8540, 0xa88a5c, 0x86693f, 0xa88a5c], rise: 0.25, bg: 0x4a7a64, fog: [26, 52], hemi: [0xc8ecd0, 0x4a6a38, 2], sun: [0xffe0a0, 2.1, [-7, 12, 6]], glow: 0xb8ff90, ray: 0xf4f0a0, blades: 5200, grass: [0x5f9a44, 0x74ac4c, 0x4f8a48], bloom: [0xf0e8ff, 0xffe07a],
    tall: ({ b, r }, x, z, s, out) => b.add('aldea', r.next() < 0.5 ? 'tree_single_A' : 'tree_single_B', x, z, { s: s * r.range(0.85, 1), rot: r.next() * 6, y: Math.min(0.6, out * 0.12), tint: [0xffffff, 0xd8f0c0, 0xb8dcb8][r.int(3)] }),
    low: (k, x, z) => k.r.next() < 0.3 ? rock(k, x, z, 3 + k.r.next() * 1.6, 0xb4cca8) : bush(k, x, z, 0x4f8a3c, 0x6aa04a),
    gate: (k, x, z, a) => turned(k, x, z, a, pair(q => [...at(trunk(k.r, 0.5, 3.6), q * 2, 0, 0), ...at([[new T.CylinderGeometry(0.16, 0.28, 2.7, 6).rotateZ(q * 1.05).translate(-q * 1.05, 0, 0), 0x6a4c36], [new T.IcosahedronGeometry(0.7, 0).scale(1.5, 0.6, 0.8), 0x6f9a48]], q * 1.85, 3.9, 0), ...place(bramble(), q * 2.8, 0.2, q, 1.4)])),
    tale: ({ b, bits }, x, z) => { b.add('aldea', 'tent', x - 1.9, z + 0.1, { s: 5, rot: 0.5 }).add('aldea', 'resource_lumber', x + 1.8, z + 0.5, { s: 2.6 }); bits.push(...place(fagots(), x, z)); },
    bar: ({ bits }, x, z, a, open) => bits.push(...place(open ? halves(0x6a4c36) : [...log(0x6a4c36, 0xd2ac78), [new T.IcosahedronGeometry(0.9, 1).translate(0.2, 0.9, -2), 0x5f9244]], x, z, a)),
    air: (m, g) => m.put('leaf', 40, [-g.hw, g.hw, 3, 6, -g.hd, g.hd], { life: 7, size: 0.2, color: [0x9ac850, 0xd0b050, 0xc87a3a], vel: [0.5, -0.65, 0.2], wander: 0.6 }).put('fly', 40, [-g.hw, g.hw, 0.5, 3, -g.hd, g.hd], { life: 7, size: 0.24, color: [0xe8ff90, 0xb8ff80], vel: [0.1, 0.05, 0.08], wander: 0.7 }),
  },
  crypt: {
    soil: [0x6d7a68, 0x55625c, 0xa39a98, 0x7d7480, 0xa39a98], rise: 0.42, bg: 0x6a6488, fog: [24, 50], hemi: [0xd0c8ec, 0x564e60, 1.9], sun: [0xffd8b8, 1.9, [-8, 11, 5]], glow: 0xc8a8ff, ray: 0xe0d0ff, blades: 3200, grass: [0x6a7a5c, 0x7e8a66, 0x5a6a5c], bloom: [0xd8c8ff, 0xf0e8f8],
    tall: (k, x, z, s, out) => out < 1.8 && k.r.next() < 0.34 ? bare(k, x, z, s * 1.05) : rock(k, x, z, s * k.r.range(1.9, 2.6), [0xb0a8c8, 0x9a94b4, 0xc4bcd6][k.r.int(3)], out * 0.1),
    low: (k, x, z) => k.r.next() < 0.5 ? grave(k, x, z) : k.r.next() < 0.5 ? rock(k, x, z, 3 + k.r.next() * 1.4, 0xb8b0cc) : bush(k, x, z, 0x5c6a54, 0x6f7a5c),
    gate: (k, x, z, a) => { turned(k, x, z, a, [...pair(q => [[box(1, 3.6, 1, q * 2.1, 1.8, 0), 0x9a92b4], [box(1.3, 0.4, 1.3, q * 2.1, 3.7, 0), 0xb4acce], [new T.ConeGeometry(0.7, 0.9, 4).rotateY(0.785).translate(q * 2.1, 4.35, 0), 0x7c7498]] as Bit[]), [box(5.2, 0.6, 1, 0, 3.5, 0), 0xa69ec0], [box(3.3, 3.2, 0.2, 0, 1.6, 0.5), 0x140a22]]); },
    tale: (k, x, z) => { k.bits.push(...place([[box(1, 1.5, 0.28, 0, 0.75, 0), 0xb8b2d0], [new T.CylinderGeometry(0.5, 0.5, 0.28, 12).rotateX(HALF).translate(0, 1.5, 0), 0xb8b2d0], [box(1.3, 0.16, 1.7, 0, 0.08, 0.5), 0x86809c], [new T.IcosahedronGeometry(0.16, 1).translate(0.3, 0.3, 0.7), 0xe8a0b8], [new T.IcosahedronGeometry(0.13, 1).translate(0.1, 0.28, 0.85), 0xf0e0a0]], x, z)); k.b.add('mazmorra', 'candle_triple', x - 0.75, z + 0.55, { s: 0.8 }); },
    bar: ({ bits }, x, z, a, open) => bits.push(...place([...pair(q => [[box(0.3, 1.9, 0.3, 0, 0.95, q * 1.9), 0x8a84a4]] as Bit[]), ...[-1.5, -0.9, -0.3, 0.3, 0.9, 1.5].filter(v => !open || Math.abs(v) > 1.2).map((v): Bit => [new T.CylinderGeometry(0.05, 0.05, 1.7, 5).translate(0, 0.85, v), 0x3c3a4a]), ...(open ? [] : [[box(0.1, 0.12, 3.6, 0, 1.3, 0), 0x3c3a4a], [box(0.1, 0.12, 3.6, 0, 0.5, 0), 0x3c3a4a]] as Bit[])], x, z, a)),
    air: (m, g) => m.put('leaf', 22, [-g.hw, g.hw, 3, 6, -g.hd, g.hd], { life: 8, size: 0.17, color: [0x9a8a78, 0x7a6a70], vel: [0.7, -0.5, 0.2], wander: 0.7 }).put('dust', 50, [-g.hw, g.hw, 0.3, 3, -g.hd, g.hd], { life: 9, size: 0.1, color: [0xe0d8ff], vel: [0.12, 0.05, 0.06], wander: 0.6 }),
  },
  mines: {
    soil: [0x7c9a64, 0x587c5a, 0xb0a07c, 0x86785c, 0xb0a07c], rise: 0.3, bg: 0x6a98a0, fog: [26, 54], hemi: [0xd8f0f0, 0x56705c, 2], sun: [0xfff0c8, 2.2, [7, 13, 6]], glow: 0x8fe0e8, ray: 0xe0fff0, blades: 4600, grass: [0x7a9a50, 0x94a85c, 0x5c8a5a], bloom: [0xffe07a, 0xf8fff0], water: [0x1f6a80, 0x58b8bc, 0xf0ffff],
    tall: (k, x, z, s, out) => k.r.next() < 0.3 ? k.b.add('aldea', k.r.next() < 0.5 ? 'tree_single_A' : 'tree_single_B', x, z, { s: s * 0.95, rot: k.r.next() * 6, tint: 0xb8dcc0 }) : rock(k, x, z, s * k.r.range(1.9, 2.5), [0xa8bcb4, 0x94aca8, 0xbcc8b8][k.r.int(3)], out * 0.08),
    low: (k, x, z) => k.r.next() < 0.3 ? rock(k, x, z, 3 + k.r.next() * 1.6, 0xa8bcb4) : k.bits.push(...place(Array.from({ length: 7 }, (_, j): Bit => [new T.ConeGeometry(0.045, 1.05 + (j % 3) * 0.22, 4).translate(0, 0.5, 0).rotateX(((j * 37) % 10 - 5) * 0.035).translate(Math.sin(j * 2.4) * 0.4, 0, Math.cos(j * 2.4) * 0.34), j % 3 ? 0x7f9a4e : 0xa8a05c, 0.1]), x, z, k.r.next() * 6)),
    gate: (k, x, z, a) => { turned(k, x, z, a, [...pair(q => [[box(0.5, 3.6, 0.5, q * 1.9, 1.8, 0), 0x7a5636], [box(0.3, 1.5, 0.3, q * 1.45, 3, 0), 0x6a4a30]] as Bit[]), [box(4.9, 0.55, 0.6, 0, 3.7, 0), 0x8a6440], [box(3.4, 3.5, 0.2, 0, 1.75, 0.5), 0x0c1418]]); for (const q of [-1, 1]) rock(k, x + Math.sin(a) * 2.4 + Math.cos(a) * q * 3.4, z + Math.cos(a) * 2.4 - Math.sin(a) * q * 3.4, 8, 0x9ab0ac); },
    tale: ({ b, bits }, x, z) => { b.add('aldea', 'tent', x + 1.9, z + 0.1, { s: 5, rot: -0.5 }).add('aldea', 'barrel', x - 1.7, z + 0.3, { s: 5 }).add('aldea', 'crate_A_big', x - 2.3, z - 0.5, { s: 4.4, rot: 0.4 }); bits.push(...place(fagots(), x, z)); },
    bar: ({ bits }, x, z, a, open) => bits.push(...place(open ? halves(0x7a5636).map(([g, c]): Bit => [g, c]) : [[box(0.5, 0.5, 4.4, 0, 1.0, 0), 0x8a6440], [new T.BoxGeometry(0.46, 0.46, 4.6).rotateX(0.5).translate(0.3, 1, 0), 0x7a5636], [new T.BoxGeometry(0.46, 0.46, 4.6).rotateX(-0.5).translate(-0.3, 1, 0), 0x6e4e32]], x, z, a)),
    air: (m, g) => m.put('dust', 50, [-g.hw, g.hw, 0.4, 3.5, -g.hd, g.hd], { life: 9, size: 0.1, color: [0xf0fff0], vel: [0.25, 0.05, 0.1], wander: 0.6 }).put('fly', 24, [-g.hw, g.hw, 0.4, 1.8, -g.hd, g.hd], { life: 5, size: 0.14, color: [0x9ff0ff, 0xe8ffb0], vel: [0.3, 0, 0.2], wander: 1.2 }),
  },
  ruins: {
    soil: [0xb98a58, 0x94683f, 0xf2e8cc, 0xd8c8a0, 0xf0e2bc], dunes: true, rise: 0.22, bg: 0xe8cf98, fog: [30, 60], hemi: [0xfff0d0, 0xb08a58, 1.8], sun: [0xfff2d0, 2.5, [6, 14, 7]], glow: 0xffe9a8, ray: 0xffe8b0, blades: 1700, grass: [0xc0a850, 0xa89848, 0xd0b868], bloom: [0xf0a070, 0xfff0d0],
    tall: (k, x, z, s, out) => { const n = k.r.next(); if (out < 2.2 && n < 0.42 && s > 2.2) k.bits.push(...place(pillar(k.r, 0.42 + k.r.next() * 0.16, Math.max(1.2, s * 0.75)), x, z, k.r.next() * 6)); else if (n < 0.55) wall(k.r, -1.1, 1.1, Math.min(s * 0.8, 3), k.bits, v => [x + v, z, 0]); else k.bits.push(...place([[new T.DodecahedronGeometry(0.5, 0).scale(1.1, 0.95, 1).translate(0, 0.36, 0), 0xb4a898], [new T.DodecahedronGeometry(0.34, 0).translate(0.55, 0.2, 0.2), 0x9c9084]], x, z, k.r.next() * 6, Math.min(s, 3.2) * 0.8)); },
    low: (k, x, z) => { const n = k.r.next(); k.bits.push(...place(n < 0.35 ? [[box(1.3, 0.6, 0.75, 0, 0.3, 0), 0xc4baa8], [box(0.8, 0.5, 0.7, 0.2, 0.84, 0), 0xd4ccba]] : n < 0.6 ? [[new T.CylinderGeometry(0.42, 0.42, 1.3, 10).rotateZ(HALF).translate(0, 0.4, 0), 0xc4baa8]] : [[new T.DodecahedronGeometry(0.55, 0).translate(0, 0.3, 0), 0xb4a898], [new T.DodecahedronGeometry(0.34, 0).translate(0.6, 0.2, 0.2), 0x9c9084]], x, z, k.r.next() * 6)); },
    gate: (k, x, z, a) => turned(k, x, z, a, [...pair(q => at(pillar(k.r, 0.5, 3.4), q * 2, 0, 0)), [box(5.4, 0.6, 1.2, 0, 4.1, 0), 0xf4e4b8], [box(4.6, 0.34, 1, 0, 4.56, 0), 0xd8bd84], [new T.OctahedronGeometry(0.36).translate(0, 5.2, 0), 0xffe08a]]),
    tale: ({ b, bits }, x, z) => { b.add('mazmorra', 'table_medium', x, z + 0.2, { s: 0.85 }).add('mazmorra', 'candle_triple', x + 0.6, z + 0.2, { y: 0.85, s: 0.7 }).add('mazmorra', 'stool', x - 1.3, z + 0.4); bits.push([box(0.7, 0.05, 0.5, x - 0.2, 0.9, z + 0.2), 0xfff4d8]); },
    bar: ({ bits }, x, z, a, open) => bits.push(...place(open ? [[box(0.6, 0.5, 1, 0, 0.25, 2.1), 0xe0c890], [box(0.6, 0.5, 1, 0, 0.25, -2.1), 0xd8bd84]] : [[new T.BoxGeometry(0.7, 1.7, 4.3).rotateZ(0.14).translate(0, 0.8, 0), 0xe4ce9a], [box(0.9, 0.5, 1.3, -0.5, 0.25, 1), 0xc4a670]], x, z, a)),
    air: (m, g) => m.put('sand', 60, [-g.hw - 4, g.hw, 0.12, 1.6, -g.hd, g.hd], { life: 2.6, size: 0.95, color: [0xffe8b8, 0xf0c888], vel: [3.4, 0.12, 0.9], wander: 0.25 }).put('dust', 40, [-g.hw, g.hw, 0.4, 4, -g.hd, g.hd], { life: 8, size: 0.09, color: [0xfff0c8], vel: [0.5, 0.06, 0.15], wander: 0.4 }),
  },
  palace: {
    soil: [0xe8f0fa, 0xc8d6ea, 0xb0a8b8, 0x8f8a9e, 0xd8e0ee], rise: 0.45, bg: 0xb4c8e4, fog: [26, 54], hemi: [0xe8f2ff, 0x8a94b4, 1.5], sun: [0xffe8d8, 1.8, [-7, 13, 6]], glow: 0xd8b0ff, ray: 0xe8f0ff, blades: 700, grass: [0x9ab0b8, 0xb0c4c8], bloom: [0xc8d8ff],
    tall: (k, x, z, s, out) => k.r.next() < (out < 3 ? 0.72 : 0.5) ? pine(k, x, z, s * 1.15) : rock(k, x, z, s * k.r.range(2, 2.7), [0xc4cce0, 0xd8e0f0, 0xb0b8d4][k.r.int(3)], out * 0.1),
    low: (k, x, z) => k.r.next() < 0.4 ? rock(k, x, z, 3 + k.r.next() * 1.6, 0xd0d8ec) : k.bits.push(...place([[new T.IcosahedronGeometry(0.66, 1).scale(1.25, 0.72, 1).translate(0, 0.14, 0), 0xf4f8ff], [new T.IcosahedronGeometry(0.4, 1).translate(0.6, 0.08, 0.2), 0xe0e9f6]], x, z, k.r.next() * 6, k.r.range(0.9, 1.25))),
    gate: (k, x, z, a) => turned(k, x, z, a, [...pair(q => [[box(1.1, 4, 1.1, q * 2.2, 2, 0), 0xd0c4e0], [box(1.4, 0.4, 1.4, q * 2.2, 4.1, 0), 0xf0e8ff], [new T.ConeGeometry(0.85, 1.3, 4).rotateY(0.785).translate(q * 2.2, 4.95, 0), 0x7a4fb0]] as Bit[]), [box(5.4, 0.7, 1, 0, 3.7, 0), 0xe0d6f0], [box(3.3, 3.4, 0.2, 0, 1.7, 0.5), 0x1c0f24], [new T.OctahedronGeometry(0.34).translate(0, 4.4, 0), 0xffd34d]]),
    tale: ({ bits }, x, z) => bits.push(...place([[box(1.5, 0.6, 1.5, 0, 0.3, 0), 0xb0a8c4], [new T.CylinderGeometry(0.36, 0.56, 1.7, 8).translate(0, 1.45, 0), 0xd4cce4], [new T.IcosahedronGeometry(0.34, 1).translate(0, 2.55, 0), 0xe0d8ee], [new T.CylinderGeometry(0.1, 0.12, 1.1, 6).rotateX(-0.9).translate(0.42, 1.8, 0.3), 0xd4cce4], [new T.IcosahedronGeometry(0.4, 1).scale(1, 0.35, 1).translate(0, 2.85, 0), 0xffffff]], x, z)),
    bar: ({ bits }, x, z, a, open) => bits.push(...place((open ? [-2, 2] : [-1.8, -1.2, -0.6, 0, 0.6, 1.2, 1.8]).map((v, j): Bit => [new T.ConeGeometry(0.34, 1.3 + (j % 3) * 0.5, 5).translate(j % 2 ? 0.2 : -0.1, 0.6, v), j % 2 ? 0xbfe6ff : 0xe4f6ff]), x, z, a)),
    air: (m, g) => m.put('dust', 130, [-g.hw, g.hw, 0.3, 6, -g.hd, g.hd], { life: 7, size: 0.15, color: [0xffffff, 0xe8f2ff], vel: [0.5, -0.7, 0.25], wander: 0.5 }),
  },
};
const fagots = () => [0, 1, 2].map((k): Bit => [new T.CylinderGeometry(0.08, 0.1, 0.9, 6).rotateZ(1.3).rotateY(k * 2.1).translate(0, 0.1, 0), 0x5a402e]);
/** Lo lejos que está cada punto del borde y del camino, medido una vez por zona: preguntarlo miles de veces era lo que más tardaba al entrar. */
const Q = 0.5, fields = new Map<ZoneId, { out: (x: number, z: number) => number; path: (x: number, z: number) => number }>();
function field(z: ZoneId) {
  const old = fields.get(z); if (old) return old; const g = REGIONS[z], X = g.hw + 19, Z = g.hd + 18, nx = Math.ceil(X * 2 / Q) + 2, nz = Math.ceil(Z * 2 / Q) + 2, a = new Float32Array(nx * nz), b = new Float32Array(nx * nz);
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { a[j * nx + i] = edge(g, i * Q - X, j * Q - Z); b[j * nx + i] = trod(g, i * Q - X, j * Q - Z); }
  const read = (f: Float32Array) => (x: number, zz: number) => { const u = Math.max(0, Math.min(nx - 1.001, (x + X) / Q)), v = Math.max(0, Math.min(nz - 1.001, (zz + Z) / Q)), i = u | 0, j = v | 0, s = u - i, t = v - j, k = j * nx + i; return (f[k] * (1 - s) + f[k + 1] * s) * (1 - t) + (f[k + nx] * (1 - s) + f[k + nx + 1] * s) * t; };
  const made = { out: read(a), path: read(b) }; fields.set(z, made); return made;
}
export function trail(rm: Room, p: Profile): Place {
  const zone = rm.region!, g = REGIONS[zone], L = LOOK[zone], { out: off, path } = field(zone), b = new Batch(), bits: Bit[] = [], group = new T.Group(), marks: Place['marks'] = new Map(), r = new Rng(63), k: Kit = { b, bits, r }, air = new Motes(9), fire = new Flames(), lights: Place['lights'] = [], feet: [number, number, number][] = [], lit = (x: number, y: number, z: number, c: number, s: number, o: number) => { const l = glow(c, s, o); l.position.set(x, y, z); group.add(l); };
  /** Hasta qué altura se puede poner algo sin tapar el camino que queda detrás: la cámara mira desde el sur. */
  const free = (x: number, z: number) => { for (let q = 0.8; q < 7; q += 0.8) if (off(x, z - q) < 0.2) return q; return 7; };
  const [gx, gz] = g.gate, last = g.ways.cut.pts.at(-2)!, face = Math.atan2(gx - last[0], gz - last[1]), shore = (x: number) => 2.4 + Math.sin(x * 0.55) * 1.1 + Math.sin(x * 1.37 + 2) * 0.6, lake = (x: number, z: number) => !!L.water && off(x, z) > 1.1 && z > shore(x) + 0.6 && off(x, z) < 20 && x < 20;
  const STEP = 1.55;
  for (let x = -g.hw - 15; x < g.hw + 15; x += STEP) for (let z = -g.hd - 13; z < g.hd + 7; z += STEP) {
    const a = x + r.range(-0.5, 0.5), c = z + r.range(-0.5, 0.5), out = off(a, c); if (out < 0.35 || out > 4.5 && r.next() < 0.5) continue;
    if (Math.hypot(a - gx - Math.sin(face) * 1.7, c - gz - Math.cos(face) * 1.7) < 3.1 || lake(a, c) && r.next() < 0.86) continue;
    const s = Math.min(free(a, c) * 1.05, out < 1.6 ? 3.4 : 4.6 + r.next() * 2); if (s > 2 && !lake(a, c)) { L.tall(k, a, c, s, out); if (out < 1.6) feet.push([a, c, 1.1]); } else L.low(k, a, c);
  }
  // Una segunda hilera baja en la misma orilla del camino: el borde se ve, no se adivina.
  for (let x = -g.hw; x < g.hw; x += 0.9) for (let z = -g.hd; z < g.hd + 2; z += 0.9) { const a = x + r.range(-0.3, 0.3), c = z + r.range(-0.3, 0.3), out = off(a, c); if (out > 0.3 && out < 0.95 && r.next() < 0.3 && Math.hypot(a - gx, c - gz) > 4) L.low(k, a, c); }
  L.gate(k, gx, gz, face); lit(gx + Math.sin(face) * 1.5, 1.6, gz + Math.cos(face) * 1.5, L.glow, 4.4, 0.42);
  for (const u of rm.uses) {
    if (u.kind === 'sign') { const w = g.ways[u.ref as 'safe'].pts, a = Math.atan2(w[1][0] - w[0][0], w[1][1] - w[0][1]), sx = u.x + Math.cos(a) * 1.5, sz = u.z - Math.sin(a) * 1.5; bits.push(...place([[new T.CylinderGeometry(0.07, 0.09, 1.5, 6).translate(0, 0.75, 0), 0x6a4c36], [new T.BoxGeometry(1, 0.42, 0.1).translate(0.12, 1.3, 0.06), u.ref === 'risk' ? 0xb0553c : u.ref === 'cut' ? 0x8a7a6a : 0x6f9a58]], sx, sz)); }
    if (u.kind === 'spot' && u.ref === 'cache') { const m = new T.Group(); m.position.set(u.x, 0, u.z); m.add(prop('mazmorra', 'chest')); const l = glow(0xffc83c, 3, 0.35); l.position.y = 1; m.add(l); group.add(m); marks.set(u.id, m); }
  }
  const [rx, rz] = g.spots.rest.at; bits.push(...place([[new T.CylinderGeometry(0.8, 0.95, 0.55, 9).translate(0, 0.27, 0), 0x9a98a0], [new T.CylinderGeometry(0.62, 0.62, 0.06, 9).translate(0, 0.56, 0), 0x6fd0e8], [new T.CylinderGeometry(0.16, 0.22, 1.5, 6).translate(0, 0.9, -0.55), 0x86848e]], rx, rz)); lit(rx, 1, rz, 0x8fe8ff, 2.8, 0.4);
  const [tx, tz] = g.spots.tale.at; L.tale(k, tx, tz); if (zone === 'forest' || zone === 'mines') { fire.put(tx, 0.15, tz, 0.9, 0xffa040); lights.push([tx, 1, tz, 0xffb060]); } else lit(tx, 1.4, tz, L.glow, 2.6, 0.35);
  const cut = g.ways.cut.pts, near = cut.findIndex((_, i) => i && Math.hypot(cut[i][0] - g.start[0], cut[i][1] - g.start[1]) > Math.hypot(g.bar[0] - g.start[0], g.bar[1] - g.start[1])), lean = Math.atan2(cut[near][0] - cut[near - 1][0], cut[near][1] - cut[near - 1][1]); L.bar(k, g.bar[0], g.bar[1], lean - HALF, cutOpen(p, zone));
  // Con el jefe vencido, el camino cambia: faroles encendidos, estandarte en la puerta y flores.
  const won = beatenZone(p, zone); if (won) {
    for (const w of [g.ways.safe, g.ways.risk]) for (const [i, [x, z]] of w.pts.entries()) { if (!i || i === w.pts.length - 1) continue; const [px, pz] = w.pts[i - 1], a = Math.atan2(x - px, z - pz), q = i % 2 ? 1 : -1, lx = x + Math.cos(a) * q * 1.75, lz = z - Math.sin(a) * q * 1.75; bits.push(...place([[new T.CylinderGeometry(0.06, 0.09, 2, 6).translate(0, 1, 0), 0x5f4028], [box(0.34, 0.06, 0.34, 0, 2.02, 0), 0x3c3040], [box(0.22, 0.3, 0.22, 0, 2.2, 0), LIT], [new T.ConeGeometry(0.26, 0.2, 4).rotateY(0.785).translate(0, 2.46, 0), 0x3c3040]], lx, lz)); lit(lx, 2.2, lz, 0xffc070, 2.2, 0.5); if (i % 3 === 1) lights.push([lx, 2.1, lz, 0xffb860]); }
    for (const q of [-1, 1]) turned(k, gx + Math.cos(face) * q * 3.3, gz - Math.sin(face) * q * 3.3, face, [[new T.CylinderGeometry(0.06, 0.08, 3.4, 6).translate(0, 1.7, 0), 0x5f4028], [box(0.9, 1.7, 0.06, 0, 2.4, -0.08), 0xffd060], [box(0.5, 0.5, 0.08, 0, 2.5, -0.1), 0xc0503c]]);
  }
  for (const w of b.wicks) fire.put(w.x, w.y, w.z, 0.2, 0xffa040); L.air(air, g);
  const rays = new Shafts(); for (const w of Object.values(g.ways)) for (let i = 1; i < w.pts.length - 1; i += 2) { const [x, z] = w.pts[i]; rays.put([x - 3.6, 8, z - 1.6], [x, 0.05, z], 1.2, L.ray, 0.13); }
  // Suelo.
  const w = g.hw * 2 + 36, d = g.hd * 2 + 34, geo = new T.PlaneGeometry(w, d, Math.round(w * 1.5), Math.round(d * 1.5)).rotateX(-HALF), pos = geo.getAttribute('position'), col = new Float32Array(pos.count * 3), n = new Noise(41), c = new T.Color();
  for (let i = 0; i < pos.count; i++) { const x = pos.getX(i), z = pos.getZ(i), out = off(x, z), q = n.sum(x * 0.16, z * 0.16), dip = L.water && x < 22 ? Math.min(1, Math.max(0, (out - 0.5) * 0.8)) * Math.max(0, Math.min(1, (z - shore(x) + 1) / 3, (22 - x) / 3)) : 0; pos.setY(i, (out > 0.3 ? Math.min(1.6, (out - 0.3) * L.rise) * (0.5 + q) : 0) * (1 - dip) - dip * 1.1); c.setRGB((path(x, z) - 0.9 + (q - 0.5) * 0.7) * 0.8, 2, (out > 0.4 ? 0.8 : 1) * (0.97 + r.next() * 0.05)); c.toArray(col, i * 3); }
  geo.setAttribute('color', new T.BufferAttribute(col, 3)); geo.computeVertexNormals(); const land = new T.Mesh(geo, surface({ soil: L.soil, dunes: L.dunes })); land.receiveShadow = true; land.userData.own = true;
  let fishes: ReturnType<typeof shoal> | undefined; if (L.water) { const s = new T.PlaneGeometry(56, 30, 60, 34).rotateX(-HALF).translate(-7, 0, 14); s.deleteAttribute('uv'); s.deleteAttribute('normal'); const m = new T.Mesh(flowing(s, (x, z) => [x * 0.3, z, Math.max(0, Math.min(1.1, 1.15 - (off(x, z) - 0.7) * 0.7)), 0]), waterMat({ deep: L.water[0], shallow: L.water[1], foam: L.water[2], sun: [0xfff0c8, 7, 13, -6] })); m.position.y = -0.34; m.userData.own = true; group.add(m); fishes = shoal(6, { at: v => [v, 13.6 + Math.sin(v * 0.25) * 0.5], from: -4, to: 15, wide: 0.5, y: -0.34, skip: v => off(v, 13.6 + Math.sin(v * 0.25) * 0.5) < 1.5 }); group.add(fishes.mesh); }
  group.add(land, reflectable(mesh(bits)), reflectable(b.build()), rays.build(), air.build(), fire.build(), anchors(feet, 0.04, 0.45));
  group.add(turf(8, L.blades, [-g.hw - 1, g.hw + 1, -g.hd - 1, g.hd + 2], (x, z, q) => { if (path(x, z) < 1.15 + q.next() * 0.5) return; const out = off(x, z); if (out > 1.2) return; return { color: L.grass[q.int(L.grass.length)], h: 0.16 + q.next() * 0.2 + (out > -0.4 ? 0.14 : 0), flower: q.next() < (won ? 0.13 : 0.04) ? L.bloom[q.int(L.bloom.length)] : undefined }; }));
  return { group, bg: L.bg, fog: L.fog, hemi: L.hemi, sun: [L.sun[0], L.sun[1], new T.Vector3(...L.sun[2])], hero: [0xffe6c0, 0], lights, marks, sky: [0.34, 1], mirror: () => layer('mirror') ? L.water ? -0.34 : 0 : undefined, tick: t => fishes?.move(t) };
}
