import * as T from 'three';
import { ENEMIES, isBoss, type EnemyKind, type Trait } from '../core/data';
import type { Enemy } from '../core/room';
import type { Actor } from './assets';
import type { Ground } from './fisica';
import { glow } from './fx';
import { surface } from './surface';
import { join, type Bit } from './tools';

/** Lo que el escenario necesita de cualquier figura, sea un personaje con esqueleto o una criatura hecha por código. */
export type Figure = Pick<Actor, 'root' | 'mat' | 'glow' | 'flash' | 'play' | 'stand' | 'update' | 'dispose' | 'busy' | 'playing' | 'bones' | 'hold' | 'trod'>;

// ---------- Formas ----------
const HALF = Math.PI / 2;
const box = (w: number, h: number, d: number, x = 0, y = 0, z = 0) => new T.BoxGeometry(w, h, d).translate(x, y, z);
const rod = (r0: number, r1: number, h: number, n = 6) => new T.CylinderGeometry(r0, r1, h, n);
const cone = (r: number, h: number, n = 5) => new T.ConeGeometry(r, h, n);
const lump = (r: number, sx = 1, sy = 1, sz = 1, d = 1) => new T.IcosahedronGeometry(r, d).scale(sx, sy, sz);
/** Rama o púa que sale de un punto hacia una dirección. */
const twig = (x: number, y: number, z: number, dx: number, dy: number, dz: number, r: number, l: number, n = 4) => new T.ConeGeometry(r, l, n).translate(0, l / 2, 0).applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), new T.Vector3(dx, dy, dz).normalize())).translate(x, y, z);
const BARK = 0x5d4633, DARK = 0x3b2c22, MOSS = 0x6f9a48, LEAF = 0x86b84e, THORN = 0xd8c49a, SAND = 0xd9bd84, PALE = 0xf0dca8, SHADE = 0xa8885a, GOLD = 0xe0ac3a, QUARTZ = 0xffc2dc, MARBLE = 0xf4f1f6, VEIN = 0xb4bacb, SLATE = 0x7f879c, COPPER = 0xb5743f, UMBER = 0x7a4a2e, PINK = 0xe884b4;

/** Cada parte se mueve por su cuenta alrededor de su punto de giro. */
interface Part { at: [number, number, number]; bits: () => Bit[] }
interface Shape { tall: number; eyes: [number, number, number, number][]; eye: number; look: string; parts: Record<string, Part> }
/** Dos patas en diagonal comparten malla: con dos mallas anda un cuadrúpedo. */
const pair = (x: number, z: number, l: number, r: number, c: number, hoof: number): Bit[] => [[rod(r, r * 0.7, l).translate(x, -l / 2, z), c], [rod(r, r * 0.7, l).translate(-x, -l / 2, -z), c], [box(r * 2.4, r * 1.6, r * 3, x, -l, z + r * 0.4), hoof], [box(r * 2.4, r * 1.6, r * 3, -x, -l, -z + r * 0.4), hoof]];
const SHAPES: Partial<Record<EnemyKind, Shape>> = {
  wolf: { tall: 1.7, look: 'head', eye: 0xd8ff60, eyes: [[-0.14, 0.12, 0.3, 0.3], [0.14, 0.12, 0.3, 0.3]], parts: {
    body: { at: [0, 0.82, 0], bits: () => [[lump(0.42, 0.85, 0.85, 1.5), BARK], [lump(0.36, 0.95, 0.7, 1.25).translate(0, 0.16, 0.16), MOSS], ...[-0.5, -0.25, 0, 0.25, 0.5].map((z, k): Bit => [twig(0, 0.3, z, (k % 2 - 0.5) * 0.6, 1, -0.7, 0.07, 0.42), THORN]), ...[-1, 1].map((s): Bit => [twig(s * 0.25, 0.22, 0.2, s, 0.8, -0.5, 0.06, 0.34), THORN])] },
    head: { at: [0, 1.02, 0.62], bits: () => [[lump(0.27, 0.95, 0.85, 1), BARK], [box(0.24, 0.16, 0.4, 0, -0.06, 0.32), DARK], [box(0.2, 0.05, 0.34, 0, -0.18, 0.28), THORN], [twig(-0.16, 0.12, -0.05, -0.4, 1, -0.3, 0.1, 0.34, 4), MOSS], [twig(0.16, 0.12, -0.05, 0.4, 1, -0.3, 0.1, 0.34, 4), MOSS]] },
    a: { at: [0, 0.74, 0], bits: () => pair(0.24, 0.42, 0.72, 0.085, BARK, DARK) }, b: { at: [0, 0.74, 0], bits: () => pair(-0.24, 0.42, 0.72, 0.085, BARK, DARK) },
    tail: { at: [0, 0.95, -0.58], bits: () => [[twig(0, 0, 0, 0, 0.5, -1, 0.13, 0.75, 5), MOSS]] } } },
  sprout: { tall: 1.25, look: 'body', eye: 0xffe070, eyes: [[-0.14, 0.46, 0.36, 0.3], [0.14, 0.46, 0.36, 0.3]], parts: {
    body: { at: [0, 0.06, 0], bits: () => [[lump(0.36, 1, 1.05, 1).translate(0, 0.38, 0), 0x9fc65a], [lump(0.3, 1.1, 0.5, 1.1).translate(0, 0.14, 0), BARK], [box(0.3, 0.06, 0.1, 0, 0.26, 0.31), DARK], ...[-0.09, 0, 0.09].map((x): Bit => [cone(0.03, 0.1, 4).translate(x, 0.27, 0.36), 0xfff4d8]), ...[0, 1, 2, 3, 4].map((k): Bit => [twig(0, 0.68, 0, Math.sin(k * 1.257), 1.1, Math.cos(k * 1.257), 0.12, 0.42, 4), k % 2 ? LEAF : 0x5f9440])] },
    a: { at: [0, 0.16, 0], bits: () => [[box(0.14, 0.16, 0.24, 0.15, -0.08, 0.05), DARK]] }, b: { at: [0, 0.16, 0], bits: () => [[box(0.14, 0.16, 0.24, -0.15, -0.08, 0.05), DARK]] } } },
  spitter: { tall: 2.1, look: 'head', eye: 0xffa0ff, eyes: [[-0.2, -0.16, 0.42, 0.34], [0.2, -0.16, 0.42, 0.34]], parts: {
    body: { at: [0, 0, 0], bits: () => [[rod(0.26, 0.42, 1.1, 8).translate(0, 0.55, 0), 0xe6d6b4], [lump(0.6, 1, 0.35, 1).translate(0, 0.08, 0), BARK], ...[0, 1, 2, 3, 4, 5].map((k): Bit => [twig(Math.sin(k * 1.047) * 0.35, 0.1, Math.cos(k * 1.047) * 0.35, Math.sin(k * 1.047), 0.25, Math.cos(k * 1.047), 0.1, 0.62), BARK])] },
    head: { at: [0, 1.15, 0], bits: () => [[new T.SphereGeometry(0.78, 10, 5, 0, 6.283, 0, 1.6).scale(1, 0.8, 1), 0xa8508c], [rod(0.76, 0.4, 0.2, 10).translate(0, -0.08, 0), 0xe6c8d4], [lump(0.32, 1, 0.8, 1).translate(0, -0.2, 0.12), 0xe6d6b4], [rod(0.13, 0.1, 0.16, 7).rotateX(HALF).translate(0, -0.32, 0.42), DARK], ...[[0.3, 0.5, 0.25], [-0.35, 0.46, 0.2], [0.05, 0.62, -0.1], [-0.1, 0.4, 0.55], [0.45, 0.32, -0.3], [-0.4, 0.38, -0.35]].map(([x, y, z]): Bit => [lump(0.11, 1, 0.6, 1, 0).translate(x, y, z), 0xffe0f0])] } } },
  stag: { tall: 3, look: 'head', eye: 0xffa040, eyes: [[-0.17, 0.12, 0.24, 0.36], [0.17, 0.12, 0.24, 0.36]], parts: {
    body: { at: [0, 1.4, 0], bits: () => [[lump(0.52, 0.9, 0.95, 1).translate(0, 0.08, 0.5), BARK], [lump(0.46, 0.9, 0.9, 1).translate(0, 0, -0.52), BARK], ...[-0.34, -0.17, 0, 0.17, 0.34].map((z): Bit => [new T.TorusGeometry(0.42, 0.06, 5, 10).scale(0.9, 1, 1).translate(0, 0, z), DARK]), [box(0.16, 0.14, 1.2, 0, 0.42, 0), MOSS], [twig(0, 0.3, -0.85, 0, 0.4, -1, 0.14, 0.4), MOSS], [rod(0.2, 0.32, 0.75, 7).rotateX(0.65).translate(0, 0.42, 0.85), BARK]] },
    head: { at: [0, 2.12, 1.05], bits: () => [[lump(0.25, 0.9, 0.95, 1.1), 0xe8dcc0], [box(0.24, 0.22, 0.5, 0, -0.12, 0.32), 0xe8dcc0], [box(0.12, 0.1, 0.1, 0, -0.06, 0.58), DARK], ...[-1, 1].flatMap((s): Bit[] => [[twig(s * 0.12, 0.16, -0.05, s, 1.1, -0.25, 0.09, 1.15, 5), THORN], [twig(s * 0.42, 0.52, -0.12, s * 0.2, 1, 0.5, 0.065, 0.62), THORN], [twig(s * 0.62, 0.74, -0.18, s * 1.2, 0.5, 0.3, 0.06, 0.55), THORN], [twig(s * 0.28, 0.36, -0.08, -s * 0.1, 1, 0.9, 0.055, 0.46), THORN], [lump(0.1, 1, 0.8, 1, 0).translate(s * 0.7, 1.05, -0.25), LEAF]])] },
    a: { at: [0, 1.2, 0], bits: () => pair(0.27, 0.5, 1.15, 0.1, BARK, 0x2a2020) }, b: { at: [0, 1.2, 0], bits: () => pair(-0.27, 0.5, 1.15, 0.1, BARK, 0x2a2020) } } },
  matron: { tall: 4.6, look: 'head', eye: 0xff7090, eyes: [[-0.2, 0.06, 0.4, 0.5], [0.2, 0.06, 0.4, 0.5]], parts: {
    body: { at: [0, 0, 0], bits: () => [[rod(0.62, 1.15, 1.7, 9).translate(0, 0.85, 0), BARK], [lump(0.86, 1, 0.95, 0.8).translate(0, 2.15, 0), BARK], [lump(0.7, 1.12, 0.6, 0.95).translate(0, 2.7, -0.08), MOSS], ...Array.from({ length: 9 }, (_, k): Bit => [twig(Math.sin(k * 0.698) * 0.8, 0.35, Math.cos(k * 0.698) * 0.8, Math.sin(k * 0.698), 0.12, Math.cos(k * 0.698), 0.26, 1.5, 5), k % 2 ? DARK : BARK]), ...Array.from({ length: 10 }, (_, k): Bit => [twig(Math.sin(k * 2.4) * 0.75, 0.7 + k * 0.2, Math.cos(k * 2.4) * 0.7, Math.sin(k * 2.4), 0.5, Math.cos(k * 2.4), 0.08, 0.5), THORN]), [box(0.62, 0.95, 0.06, 0, 1.2, 0.93).applyMatrix4(new T.Matrix4().makeRotationX(-0.12)), 0xe6dcc4]] },
    head: { at: [0, 3.15, 0.1], bits: () => [[lump(0.46, 0.9, 1.05, 0.95), 0xcdb58c], [box(0.3, 0.07, 0.1, 0, -0.22, 0.4), DARK], ...Array.from({ length: 9 }, (_, k): Bit => [twig(Math.sin(k * 0.698) * 0.25, 0.25, Math.cos(k * 0.698) * 0.25 - 0.05, Math.sin(k * 0.698), 0.8, Math.cos(k * 0.698), 0.18, 0.75, 4), k % 2 ? 0xe05878 : 0xf08aa0]), ...[0, 1, 2, 3, 4].map((k): Bit => [twig(Math.sin(k * 1.257) * 0.12, 0.4, Math.cos(k * 1.257) * 0.12 - 0.05, Math.sin(k * 1.257) * 0.5, 1, Math.cos(k * 1.257) * 0.5, 0.13, 0.7, 4), 0xffc0c8])] },
    l: { at: [0.75, 2.5, 0], bits: () => limb(1) }, r: { at: [-0.75, 2.5, 0], bits: () => limb(-1) } } },
  scarab: { tall: 1.5, look: 'head', eye: 0xff70a0, eyes: [[-0.16, 0.08, 0.2, 0.26], [0.16, 0.08, 0.2, 0.26]], parts: {
    body: { at: [0, 0.72, 0], bits: () => [[lump(0.62, 1, 0.82, 1.08), PINK], [lump(0.5, 0.95, 0.5, 1).translate(0, -0.25, 0), SHADE], [box(0.07, 0.2, 1.2, 0, 0.44, 0), 0x9a4a78], ...[[0, 0.42, -0.1, 0, 1, -0.2, 0.55], [0.3, 0.35, 0.1, 0.7, 1, 0, 0.42], [-0.3, 0.35, 0.05, -0.7, 1, 0.1, 0.45], [0.2, 0.3, -0.4, 0.4, 1, -0.8, 0.42], [-0.22, 0.3, -0.42, -0.4, 1, -0.8, 0.36]].map(([x, y, z, a, b, c, l]): Bit => [twig(x, y, z, a, b, c, 0.13, l, 5), QUARTZ])] },
    head: { at: [0, 0.56, 0.62], bits: () => [[lump(0.24, 1.1, 0.8, 0.8), SHADE], [twig(0, 0.05, 0.1, 0, 0.9, 1, 0.08, 0.5, 5), QUARTZ], [twig(-0.12, -0.08, 0.1, -0.3, 0, 1, 0.05, 0.26), DARK], [twig(0.12, -0.08, 0.1, 0.3, 0, 1, 0.05, 0.26), DARK]] },
    a: { at: [0, 0.45, 0], bits: () => claws(1) }, b: { at: [0, 0.45, 0], bits: () => claws(-1) } } },
  statue: { tall: 2.75, look: 'head', eye: 0xffe080, eyes: [[-0.1, 0.04, 0.25, 0.26], [0.1, 0.04, 0.25, 0.26]], parts: {
    body: { at: [0, 0, 0], bits: () => [[box(0.95, 0.24, 0.95, 0, 0.12, 0), SLATE], [rod(0.36, 0.46, 1.1, 9).translate(0, 0.78, 0), MARBLE], ...Array.from({ length: 7 }, (_, k): Bit => [box(0.07, 1, 0.07, Math.sin(k * 0.9) * 0.43, 0.76, Math.cos(k * 0.9) * 0.43), VEIN]), [lump(0.42, 1.05, 0.95, 0.72).translate(0, 1.6, 0), MARBLE], [new T.TorusGeometry(0.36, 0.06, 5, 12).rotateX(HALF).translate(0, 1.32, 0), GOLD]] },
    head: { at: [0, 2.16, 0], bits: () => [[lump(0.27, 0.88, 1.08, 0.92), MARBLE], [box(0.09, 0.24, 0.1, 0, 0, 0.25), VEIN], [new T.TorusGeometry(0.27, 0.05, 5, 12).rotateX(HALF).translate(0, 0.14, 0), GOLD], [box(0.42, 0.08, 0.1, 0, 0.1, 0.22), SLATE]] },
    l: { at: [0.42, 1.8, 0], bits: () => [[rod(0.12, 0.1, 0.8).translate(0, -0.4, 0), MARBLE], [rod(0.42, 0.42, 0.09, 12).rotateX(HALF).translate(0.05, -0.62, 0.22), VEIN], [rod(0.12, 0.12, 0.13, 8).rotateX(HALF).translate(0.05, -0.62, 0.24), GOLD]] },
    r: { at: [-0.42, 1.8, 0], bits: () => [[rod(0.12, 0.1, 0.8).translate(0, -0.4, 0), MARBLE], [rod(0.04, 0.05, 1.7).rotateX(HALF).translate(0, -0.8, 0.3), SLATE], [cone(0.13, 0.42, 4).rotateX(HALF).translate(0, -0.8, 1.3), GOLD]] } } },
  seer: { tall: 2.8, look: 'head', eye: 0x80f0ff, eyes: [[0, 0, 0.3, 0.7]], parts: {
    body: { at: [0, 0.5, 0], bits: () => [[new T.ConeGeometry(0.62, 1.5, 9, 1, true).translate(0, 0.75, 0), 0x3f7a94], [new T.ConeGeometry(0.5, 1.2, 9, 1, true).translate(0, 0.62, 0), 0x2a5268], ...Array.from({ length: 9 }, (_, k): Bit => [cone(0.16, 0.42, 3).rotateX(Math.PI).translate(Math.sin(k * 0.698) * 0.55, -0.08, Math.cos(k * 0.698) * 0.55), k % 2 ? 0x3f7a94 : 0x59a0b8]), [new T.TorusGeometry(0.3, 0.07, 5, 12).rotateX(HALF).translate(0, 1.18, 0), GOLD]] },
    head: { at: [0, 2.05, 0], bits: () => [[new T.TorusGeometry(0.42, 0.07, 6, 18), GOLD], [lump(0.3, 1, 1, 0.55), PALE], [rod(0.13, 0.13, 0.06, 10).rotateX(HALF).translate(0, 0, 0.17), 0x1b3c4c], ...[0, 1, 2, 3, 4, 5, 6].map((k): Bit => [twig(Math.sin((k - 3) * 0.5) * 0.46, Math.cos((k - 3) * 0.5) * 0.46, 0, Math.sin((k - 3) * 0.5), Math.cos((k - 3) * 0.5), 0, 0.07, 0.34), GOLD])] },
    l: { at: [0.5, 1.45, 0.1], bits: () => [[lump(0.13, 1, 1, 1, 0).translate(0.12, -0.2, 0.2), PALE], [twig(0, 0, 0, 0.5, -0.8, 0.7, 0.13, 0.4), 0x59a0b8]] }, r: { at: [-0.5, 1.45, 0.1], bits: () => [[lump(0.13, 1, 1, 1, 0).translate(-0.12, -0.2, 0.2), PALE], [twig(0, 0, 0, -0.5, -0.8, 0.7, 0.13, 0.4), 0x59a0b8]] } } },
  discus: { tall: 2.6, look: 'head', eye: 0xffc060, eyes: [[-0.1, 0.02, 0.24, 0.26], [0.1, 0.02, 0.24, 0.26]], parts: {
    body: { at: [0, 1, 0], bits: () => [[lump(0.44, 1.1, 1.1, 0.75).translate(0, 0.6, 0), COPPER], [rod(0.3, 0.36, 0.4, 8).translate(0, 0.1, 0), UMBER], [new T.CylinderGeometry(0.36, 0.52, 0.42, 9, 1, true).translate(0, -0.08, 0), 0xb0563c], [new T.TorusGeometry(0.33, 0.05, 5, 12).rotateX(HALF).translate(0, 0.14, 0), GOLD], [box(0.14, 0.95, 0.06, 0.12, 0.6, 0.31).applyMatrix4(new T.Matrix4().makeRotationZ(0.35)), 0xb0563c]] },
    head: { at: [0, 2.05, 0], bits: () => [[lump(0.25, 0.9, 1.05, 0.92), COPPER], [new T.TorusGeometry(0.25, 0.06, 5, 12).rotateX(HALF).translate(0, 0.1, 0), MOSS], [lump(0.25, 1.02, 0.6, 1).translate(0, 0.18, -0.03), UMBER]] },
    l: { at: [0.5, 1.8, 0], bits: () => [[rod(0.13, 0.1, 0.78).translate(0, -0.39, 0), COPPER]] },
    r: { at: [-0.5, 1.8, 0], bits: () => [[rod(0.13, 0.1, 0.78).translate(0, -0.39, 0), COPPER], [rod(0.42, 0.42, 0.1, 14).rotateZ(HALF).translate(-0.06, -0.85, 0.08), 0xc98a3c], [rod(0.2, 0.2, 0.13, 10).rotateZ(HALF).translate(-0.06, -0.85, 0.08), GOLD]] },
    a: { at: [0.2, 0.95, 0], bits: () => [[rod(0.15, 0.11, 0.9).translate(0, -0.45, 0), COPPER], [box(0.24, 0.12, 0.38, 0, -0.9, 0.06), UMBER]] }, b: { at: [-0.2, 0.95, 0], bits: () => [[rod(0.15, 0.11, 0.9).translate(0, -0.45, 0), COPPER], [box(0.24, 0.12, 0.38, 0, -0.9, 0.06), UMBER]] } } },
  archivist: { tall: 4.5, look: 'head', eye: 0xffd060, eyes: [[-0.3, 0.12, 0.44, 0.6], [0.3, 0.12, 0.44, 0.6]], parts: {
    // Un archivador de piedra con cajones, una máscara encima y dos manos sueltas.
    body: { at: [0, 0, 0], bits: () => [[box(2, 1.9, 1.5, 0, 1, 0), SAND], [box(2.3, 0.22, 1.8, 0, 0.11, 0), SHADE], [box(2.3, 0.2, 1.8, 0, 2.02, 0), PALE], ...[0, 1, 2].flatMap((r): Bit[] => [-0.5, 0.5].flatMap((x): Bit[] => [[box(0.84, 0.46, 0.1, x, 0.52 + r * 0.56, 0.78), PALE], [box(0.26, 0.08, 0.1, x, 0.52 + r * 0.56, 0.86), GOLD]])), [box(0.5, 0.05, 0.36, -0.55, 1.12, 1).applyMatrix4(new T.Matrix4().makeRotationX(0.1)), 0xfff6e0], ...[-0.7, -0.35, 0.05, 0.45].map((x, k): Bit => [box(0.24, 0.5 + k % 2 * 0.16, 0.7, x, 2.34 + k % 2 * 0.08, -0.35), [0x8a3a34, 0x2f5a6a, 0x6b5a2a, 0x54356a][k]])] },
    head: { at: [0, 3.15, 0.15], bits: () => [[lump(0.78, 0.88, 1.15, 0.6), PALE], [box(0.2, 0.6, 0.22, 0, -0.02, 0.46), SAND], [box(0.95, 0.14, 0.2, 0, 0.34, 0.38), SHADE], [box(0.46, 0.09, 0.14, 0, -0.46, 0.42), DARK], [new T.TorusGeometry(0.86, 0.09, 6, 20).scale(0.92, 1.12, 1).translate(0, 0.02, -0.06), GOLD], ...[0, 1, 2, 3, 4].map((k): Bit => [twig(Math.sin((k - 2) * 0.42) * 0.8, Math.cos((k - 2) * 0.42) * 0.95, -0.06, Math.sin((k - 2) * 0.42), Math.cos((k - 2) * 0.42), 0, 0.12, k === 2 ? 0.75 : 0.5), GOLD])] },
    l: { at: [1.75, 1.9, 0.75], bits: () => palm(1) }, r: { at: [-1.75, 1.9, 0.75], bits: () => palm(-1) } } },
};
function limb(s: number): Bit[] { return [[rod(0.26, 0.17, 1.2, 6).rotateZ(s * 0.5).translate(s * 0.28, -0.5, 0), BARK], [rod(0.17, 0.12, 1.1, 6).rotateX(-0.7).translate(s * 0.55, -1.25, 0.35), DARK], ...[-0.5, 0, 0.5].map((k): Bit => [twig(s * 0.55, -1.6, 0.7, k, -0.5, 1, 0.09, 0.62), THORN]), [lump(0.34, 1, 0.8, 1).translate(s * 0.05, 0.1, 0), MOSS]]; }
function claws(s: number): Bit[] { return [-0.35, 0, 0.35].map((z, k): Bit => [twig((k % 2 ? -s : s) * 0.42, 0.1, z, (k % 2 ? -s : s) * 1, -0.75, z * 0.8, 0.08, 0.58), 0x6b4a3a]); }
function palm(s: number): Bit[] { return [[box(0.72, 0.3, 0.72), PALE], [new T.TorusGeometry(0.34, 0.08, 5, 12).rotateY(0).translate(0, 0, -0.4), GOLD], ...[-0.27, -0.09, 0.09, 0.27].map((x): Bit => [box(0.15, 0.22, 0.5, x, 0, 0.55), SAND]), [box(0.2, 0.22, 0.42, -s * 0.44, 0, 0.12), SAND]]; }

const made = new Map<string, T.BufferGeometry>();
const clamp = (v: number) => Math.max(0, Math.min(1, v));
const NOTHING = new Map<string, T.Bone>();

/** Criatura sin esqueleto: unas pocas piezas que giran. No descarga nada. */
export class Beast implements Figure {
  readonly root = new T.Group(); readonly mat = surface({ flat: true, both: true, body: true }); readonly bones = NOTHING;
  glow = new T.Color(0); flash = 0; readonly tall: number; readonly busy = false; readonly playing = 'Idle';
  private swing = 0; private inner = new T.Group(); private parts: Record<string, T.Mesh> = {}; private home: Record<string, T.Vector3> = {}; private eyes: T.Sprite[] = []; private time = Math.random() * 9; private step = 0; private speed = 0; private e?: Enemy; private wind = 1; private down = 0;
  constructor(readonly kind: EnemyKind, elite?: Trait, small = false, gaze?: number) {
    const s = SHAPES[kind]!; this.tall = s.tall;
    for (const [n, p] of Object.entries(s.parts)) { const key = kind + n; let g = made.get(key); if (!g) made.set(key, g = join(p.bits(), 'rock')); const m = new T.Mesh(g, this.mat); m.castShadow = true; m.position.set(...p.at); this.home[n] = m.position.clone(); this.parts[n] = m; this.inner.add(m); }
    for (const [x, y, z, k] of s.eyes) { const g = glow(gaze ?? (elite ? 0xff5030 : s.eye), gaze ? k * 1.35 : k, 0.95); g.position.set(x, y, z); this.parts[s.look].add(g); this.eyes.push(g); }
    if (kind === 'stag') { const h = glow(0xff9a40, 1.3, 0.7); h.position.set(0, 0, 0); this.parts.body.add(h); this.eyes.push(h); }
    this.root.add(this.inner); this.root.scale.setScalar(isBoss(kind) ? 1 : elite ? 1.3 : small ? 0.8 : 1);
  }
  play() {} stand() {} hold() {}
  private shove?: { a: number; v: number; vy: number; x: number; z: number; y: number; spin: number; g: Ground };
  /** Muere empujada: rueda hacia `a`, rebota y se para antes de un muro. */
  push(a: number, k: number, g: Ground) { this.shove = { a, v: 3.4 * k, vy: 2.6 * Math.min(1.3, k), x: 0, z: 0, y: 0, spin: 0, g }; }
  /** Para los retratos: todas ocupan el mismo alto. */
  portrait() { this.root.scale.setScalar(2.65 / this.tall); this.time = 0; }
  /** Lee el estado del enemigo; la postura sale de él en cada fotograma. */
  /** Una zancada acaba de caer: el cuerpo pasa por su punto más bajo. */
  trod = 0;
  follow(e: Enemy, speed: number) { this.e = e; this.speed += (Math.min(6, speed) - this.speed) * 0.25; this.wind = ENEMIES[e.kind].wind; }
  update(dt: number) {
    const e = this.e, { body, head, a, b, l, r, tail } = this.parts, I = this.inner, k = this.kind, t = this.time += dt, wind = e?.state === 'wind', w = wind ? clamp(e!.t / this.wind) : 0, gone = wind && e!.t > this.wind, stun = e?.state === 'stagger', boss = isBoss(k);
    for (const n in this.parts) { this.parts[n].position.copy(this.home[n]); this.parts[n].rotation.set(0, 0, 0); }
    I.position.set(0, 0, 0); I.rotation.set(0, 0, 0); I.scale.setScalar(1); I.visible = !e?.hide;
    const stone = !!e?.stone, run = Math.min(1, this.speed / 2.5); if (!stone) this.step += dt * (3 + this.speed * 2.4) * (run > 0.05 ? 1 : 0); const s = Math.sin(this.step); this.trod = a && b && run > 0.2 && Math.sign(s) !== this.swing ? this.swing = Math.sign(s) : 0; const breath = stone ? 0 : Math.sin(t * 2.2);
    if (a && b) { a.rotation.x = s * 0.6 * run; b.rotation.x = -s * 0.6 * run; }
    body.position.y += breath * 0.02 * this.tall + Math.abs(s) * 0.05 * run; if (head) { head.position.y += breath * 0.03 * this.tall; head.rotation.z = Math.sin(t * 1.3) * (stone ? 0 : 0.06); }
    if (e?.asleep) { I.scale.set(1.06, 0.74 + breath * 0.035, 1.06); if (head) { head.rotation.x = 0.55; head.position.y -= 0.12 * this.tall; } }
    // Tomar impulso: la figura se encoge al avisar y se estira al golpear.
    const load = Math.sin(clamp(w * 1.15) * Math.PI / 2);
    if (k === 'wolf') { if (tail) tail.rotation.y = Math.sin(t * 6) * 0.4; if (wind) { I.position.z = gone ? 0.2 : -0.3 * load; I.rotation.x = gone ? -0.25 : 0.16 * load; I.position.y = gone ? 0.5 : -0.14 * load; if (gone) { a.rotation.x = -0.9; b.rotation.x = 0.9; } } }
    else if (k === 'sprout') { I.position.y = Math.abs(s) * 0.3 * run; I.scale.set(1 + Math.abs(s) * 0.08 * run, 1 - Math.abs(s) * 0.1 * run, 1); if (wind) { I.scale.y = 1 - 0.25 * load; I.rotation.x = w > 0.85 ? 0.5 : -0.2 * load; } }
    else if (k === 'spitter') { head.rotation.x = wind ? w > 0.85 ? 0.5 : -0.55 * load : breath * 0.05; body.rotation.z = Math.sin(t * 1.7) * 0.05; if (wind && e!.move === 'burrow') { I.position.y = e!.t < 0.5 ? -e!.t * 4.4 : Math.min(0, -2.2 + (e!.t - 1) * 7.3); I.rotation.y = e!.t * 9; } else if (wind) head.scale.setScalar(1 + 0.16 * load); if (!wind) head.scale.setScalar(1); }
    else if (k === 'stag') { if (wind) { head.rotation.x = 0.75 * load; head.position.y -= 0.35 * load; a.rotation.x = gone ? Math.sin(t * 26) * 0.9 : Math.max(0, Math.sin(t * 12)) * -0.6; if (gone) b.rotation.x = -a.rotation.x; } if (stun) { head.rotation.x = 0.5; } }
    else if (k === 'scarab') { if (gone) { I.position.y = 0.05; for (const p of [a, b]) p.scale.setScalar(0.01); head.scale.setScalar(0.01); body.rotation.x = t * 16; } else { for (const p of [a, b, head]) p.scale.setScalar(1); if (wind) { I.position.y = -0.12 * load; body.rotation.x = -0.4 * load; } if (stun) { I.rotation.z = Math.PI; I.position.y = 1.25; a.rotation.y = Math.sin(t * 18) * 0.3; b.rotation.y = -Math.sin(t * 18) * 0.3; } } }
    else if (k === 'statue') { l.rotation.x = -0.35; r.rotation.x = -0.1; I.rotation.z = s * 0.05 * run; if (wind) { r.rotation.x = w > 0.85 ? -1.3 : 0.9 * load; I.rotation.x = w > 0.85 ? 0.2 : -0.08; } }
    else if (k === 'seer') { I.position.y = 0.1 + Math.sin(t * 2) * 0.12; I.rotation.x = 0.16 * run; l.position.y += Math.sin(t * 2.4) * 0.08; r.position.y -= Math.sin(t * 2.4) * 0.08; head.rotation.z = t * 0.4 % 6.283 * 0; if (wind) { l.position.y += 0.7 * load; r.position.y += 0.7 * load; head.scale.setScalar(1 + 0.2 * load); } else head.scale.setScalar(1); }
    else if (k === 'discus') { l.rotation.x = -s * 0.5 * run; r.rotation.x = s * 0.5 * run; if (wind) { const turn = w > 0.85 ? -1 : 1.2 * load; I.rotation.y = turn; r.rotation.set(w > 0.85 ? -1.5 : 0.7 * load, 0, -0.5); l.rotation.z = 0.7 * load; } }
    else if (k === 'matron') { l.rotation.z = 0.12 + breath * 0.05; r.rotation.z = -0.12 - breath * 0.05; if (e?.phase === 2) I.rotation.z = s * 0.06 * run; if (wind) { const hit = w > 0.88; if (e!.move === 'slam') { l.rotation.x = r.rotation.x = hit ? 0.5 : -2.4 * load; I.rotation.x = hit ? 0.2 : -0.12 * load; } else if (e!.move === 'fan') { l.rotation.set(hit ? -1.5 : 0.3, 0, 0.6 * load); r.rotation.set(hit ? -1.5 : 0.3, 0, -0.6 * load); } else { l.rotation.z = 2.2 * load; r.rotation.z = -2.2 * load; head.rotation.x = -0.35 * load; } } }
    else if (k === 'archivist') { l.position.y += Math.sin(t * 1.6) * 0.14; r.position.y -= Math.sin(t * 1.6) * 0.14; head.position.y += Math.sin(t * 1.1) * 0.08; I.rotation.z = s * 0.03 * run; if (wind) { const hit = w > 0.86; if (e!.move === 'hands' || e!.move === 'slam') { const y = hit ? -1.55 : 1.5 * load; l.position.y += y; r.position.y += y; l.position.z += 0.5; r.position.z += 0.5; } else if (e!.move === 'fan') { l.position.x += 0.5 * load; r.position.x -= 0.5 * load; l.rotation.y = -1.2 * load; r.rotation.y = 1.2 * load; } else { l.rotation.x = r.rotation.x = -1.4 * load; l.position.y += load; r.position.y += load; head.rotation.x = -0.25 * load; } } }
    if (stun && k !== 'scarab') { I.rotation.z = Math.sin(t * 16) * 0.05 + 0.14; I.rotation.x = 0.12; }
    // Al caer se tumban de lado; los jefes y las piedras se hunden donde están.
    this.down = e?.state === 'dead' ? Math.min(1, this.down + dt * 2.6) : 0; if (this.down) { const q = this.down * this.down; if (boss || k === 'spitter') { I.scale.set(1 + q * 0.12, 1 - q * 0.55, 1 + q * 0.12); if (head) head.rotation.x = q * 0.7; } else if (this.shove) this.tumble(dt); else { I.rotation.z = q * 1.45; I.position.y = q * 0.3; } }
    for (const o of this.eyes) o.visible = !stone && !e?.asleep && !this.down && !(stun && k === 'scarab');
    this.mat.color.set(stone ? 0x8f8c92 : 0xffffff);
    this.flash = Math.max(0, this.flash - dt * 7); this.mat.emissive.copy(this.glow); if (e && e.weak > 0 && !this.down) this.mat.emissive.set(0x6a5a18); this.mat.emissive.lerp(WHITE, this.flash * 0.8);
  }
  private tumble(dt: number) {
    const s = this.shove!, r = this.root, h = Math.min(dt, 0.04), g = s.g, k = r.scale.x, wide = 0.4 * k; s.vy -= 16 * h; s.y = Math.max(0, s.y + s.vy * h); if (s.y === 0 && s.vy < 0) { s.vy *= s.vy < -1.4 ? -0.32 : 0; s.v *= 0.55; } if (s.y === 0) s.v *= Math.exp(-5 * h);
    let x = r.position.x + s.x + Math.sin(s.a) * s.v * h, z = r.position.z + s.z + Math.cos(s.a) * s.v * h; for (const o of g.solid()) if ('r' in o) { const d = Math.hypot(x - o.x, z - o.z), m = o.r + wide; if (d < m) { x = o.x + (x - o.x) / (d || 1) * m; z = o.z + (z - o.z) / (d || 1) * m; } } else { const px = o.hw + wide - Math.abs(x - o.x), pz = o.hd + wide - Math.abs(z - o.z); if (px > 0 && pz > 0) { if (px < pz) x += x < o.x ? -px : px; else z += z < o.z ? -pz : pz; } }
    s.x = Math.max(-g.hw + wide, Math.min(g.hw - wide, x)) - r.position.x; s.z = Math.max(-g.hd + wide, Math.min(g.hd - wide, z)) - r.position.z; s.spin += (1.5 - s.spin) * (1 - Math.exp(-7 * h));
    // Gira alrededor del eje que cruza el empujón, visto desde el cuerpo.
    const a = s.a - r.rotation.y, I = this.inner; I.quaternion.setFromAxisAngle(AXIS.set(Math.cos(a), 0, -Math.sin(a)), s.spin); const c = Math.cos(r.rotation.y), n = Math.sin(r.rotation.y); I.position.set((s.x * c - s.z * n) / k, s.y / k + Math.sin(s.spin) * 0.3, (s.x * n + s.z * c) / k);
  }
  dispose() { for (const o of this.eyes) o.material.dispose(); this.mat.dispose(); this.root.removeFromParent(); }
}
const WHITE = new T.Color(1, 1, 1), AXIS = new T.Vector3();
export const isWild = (k: EnemyKind) => k in SHAPES;
