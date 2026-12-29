import * as T from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

/** Herramientas de las Minas hechas por código, con el color en los vértices: ni descargas ni licencias ajenas. */
type Bit = [T.BufferGeometry, number];
const join = (bits: Bit[]) => { const c = new T.Color(), all = bits.map(([g, hex]) => { const p = g.index ? g.toNonIndexed() : g; p.deleteAttribute('uv'); p.computeVertexNormals(); const n = p.getAttribute('position').count, a = new Float32Array(n * 3); c.set(hex); for (let i = 0; i < n; i++) c.toArray(a, i * 3); p.setAttribute('color', new T.BufferAttribute(a, 3)); return p; }); const out = mergeGeometries(all); all.forEach(g => g.dispose()); return out; };
const WOOD = 0x8a5a34, IRON = 0x9aa4b4, DARK = 0x4a4652;
const tip = (x: number, y: number, z = 0, r = 0.09, l = 0.5) => new T.ConeGeometry(r, l, 4).rotateZ(x > 0 ? -1.85 : 1.85).translate(x, y, z);
export const TOOLS: Record<string, () => T.BufferGeometry> = {
  '~pick': () => join([[new T.CylinderGeometry(0.045, 0.055, 1.35, 6).translate(0, 0.4, 0), WOOD], [new T.BoxGeometry(0.3, 0.17, 0.15).translate(0, 1, 0), DARK], [tip(0.36, 0.95), IRON], [tip(-0.36, 0.95), IRON]]),
  '~lantern': () => join([[new T.CylinderGeometry(0.035, 0.035, 0.9, 6).translate(0, 0.25, 0), WOOD], [new T.TorusGeometry(0.13, 0.025, 4, 10).translate(0, 0.82, 0), DARK], [new T.CylinderGeometry(0.1, 0.2, 0.12, 6).translate(0, 1.32, 0), DARK], [new T.CylinderGeometry(0.15, 0.15, 0.3, 6).translate(0, 1.12, 0), 0xffe08a], [new T.CylinderGeometry(0.2, 0.18, 0.08, 6).translate(0, 0.94, 0), DARK]]),
  '~harpoon': () => join([[new T.CylinderGeometry(0.035, 0.04, 1.5, 6).translate(0, 0.3, 0), WOOD], [new T.ConeGeometry(0.1, 0.4, 4).translate(0, 1.22, 0), IRON], [new T.ConeGeometry(0.05, 0.24, 4).rotateZ(2.5).translate(0.11, 1.04, 0), IRON], [new T.ConeGeometry(0.05, 0.24, 4).rotateZ(-2.5).translate(-0.11, 1.04, 0), IRON], [new T.TorusGeometry(0.07, 0.025, 4, 8).rotateX(1.571).translate(0, -0.1, 0), 0xc9a066]]),
  /** Casco con lámpara. Lo llevan los mineros y el Capataz. */
  '~helmet': () => join([[new T.SphereGeometry(0.62, 10, 5, 0, 6.283, 0, 1.571).scale(1, 0.8, 1.05), 0xe0a83a], [new T.CylinderGeometry(0.76, 0.78, 0.07, 12), 0xb8842a], [new T.BoxGeometry(0.1, 0.12, 1.1).translate(0, 0.45, 0), 0xb8842a], [new T.CylinderGeometry(0.15, 0.15, 0.14, 8).rotateX(1.571).translate(0, 0.24, 0.62), 0xfff2c0]]),
  '~keg': () => join([[new T.CylinderGeometry(0.27, 0.27, 0.62, 9), 0xa8442e], [new T.CylinderGeometry(0.285, 0.285, 0.07, 9).translate(0, 0.18, 0), DARK], [new T.CylinderGeometry(0.285, 0.285, 0.07, 9).translate(0, -0.18, 0), DARK], [new T.CylinderGeometry(0.02, 0.02, 0.26, 4).translate(0, 0.42, 0), 0xe8d8b0]]),
  '~cart': () => join([[new T.BoxGeometry(1.7, 0.75, 1.15).translate(0, 0.78, 0), 0x6f5038], [new T.BoxGeometry(1.86, 0.12, 1.3).translate(0, 1.12, 0), DARK], [new T.DodecahedronGeometry(0.4).translate(-0.35, 1.22, 0.1), 0x7c8790], [new T.DodecahedronGeometry(0.34).translate(0.35, 1.22, -0.15), 0x6a747e], ...[-0.5, 0.5].flatMap((x): Bit[] => [-0.55, 0.55].map((z): Bit => [new T.CylinderGeometry(0.25, 0.25, 0.1, 9).rotateX(1.571).translate(x, 0.27, z), IRON]))]),
  /** Algas que cuelgan de los Ahogados. */
  '~weed': () => join([-0.3, -0.1, 0.12, 0.32].map((x, k): Bit => [new T.ConeGeometry(0.09, 0.62 + (k % 2) * 0.25, 4).rotateX(3.1416).translate(x, -0.2 - (k % 2) * 0.08, 0.02 * k), k % 2 ? 0x2f8a5a : 0x4aa870])),
  '~snuffer': () => join([[new T.ConeGeometry(0.5, 1.25, 8).translate(0, 0.6, 0), 0x3b4260], [new T.CylinderGeometry(0.66, 0.7, 0.08, 10), 0x2a3048], [new T.TorusGeometry(0.1, 0.03, 4, 8).translate(0, 1.32, 0), 0xc9a94a]]),
};
