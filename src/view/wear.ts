import * as T from 'three';
import { KIND, classify, give, surface } from './surface';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

/** Cascos y botas hechos por código: se ven puestos en el héroe y sirven de icono. Sin descargas nuevas. */
export type Piece = [T.BufferGeometry, number];
const TAU = Math.PI * 2;
const dome = (c: number, r = 0.69, open = 1.36, sy = 1): Piece => [new T.SphereGeometry(r, 14, 6, 0, TAU, 0, open).scale(1, sy, 1.08).translate(0, 0.62, -0.02), c];
/** Pared que rodea la nuca y deja la cara libre. `gap` es medio hueco de delante, en radianes. */
const nape = (c: number, gap: number, low: number, r = 0.69, r2 = r): Piece => [new T.CylinderGeometry(r, r2, 0.8 - low, 14, 1, true, gap, TAU - gap * 2).scale(1, 1, 1.08).translate(0, (0.8 + low) / 2, -0.02), c];
const rim = (c: number, y = 0.78, r = 0.68, w = 0.05): Piece => [new T.TorusGeometry(r, w, 5, 20).rotateX(1.571).scale(1, 1, 1.08).translate(0, y, -0.02), c];
const gem = (c: number, x: number, y: number, z: number, r = 0.08): Piece => [new T.OctahedronGeometry(r).translate(x, y, z), c];
const both = (f: (s: 1 | -1) => Piece[]) => [...f(1), ...f(-1)];
const ring = (n: number, f: (a: number, k: number) => Piece) => Array.from({ length: n }, (_, k) => f(k / n * TAU, k));
/** En coordenadas de la cabeza: la frente queda hacia +z y a unos 0,8 de alto. */
export const HELMS: Record<string, () => Piece[]> = {
  hood: () => [dome(0x9a7a5a, 0.66, 1.5, 0.95), rim(0x6b523a, 0.72, 0.66, 0.07), [new T.SphereGeometry(0.12, 8, 6).translate(0, 1.3, -0.02), 0xd8c4a0]],
  cask: () => [dome(0xaab2c0), rim(0x7d8798), [new T.BoxGeometry(0.1, 0.42, 0.06).translate(0, 0.66, 0.74), 0x7d8798], [new T.BoxGeometry(0.09, 0.09, 1.3).translate(0, 1.26, -0.02).scale(1, 1, 0.8), 0x7d8798]],
  band: () => [rim(0xc8402e, 0.86, 0.66, 0.075), gem(0xffd45e, 0, 0.87, 0.75, 0.1), [new T.BoxGeometry(0.1, 0.5, 0.04).rotateZ(0.35).rotateX(-0.3).translate(-0.12, 0.62, -0.78), 0xc8402e], [new T.BoxGeometry(0.1, 0.42, 0.04).rotateZ(-0.3).rotateX(-0.3).translate(0.1, 0.65, -0.78), 0xa83022]],
  siegehelm: () => [dome(0x59616f, 0.72), nape(0x59616f, 0.62, 0.22, 0.72), rim(0x7d8798, 0.8, 0.72, 0.06), [new T.BoxGeometry(0.12, 0.2, 1.36).translate(0, 1.32, -0.04).scale(1, 1, 0.9), 0xd5dbe6], ...both(s => [[new T.BoxGeometry(0.06, 0.5, 0.3).rotateY(s * 0.5).translate(s * 0.56, 0.5, 0.48), 0x7d8798], [new T.ConeGeometry(0.09, 0.42, 6).rotateZ(-s * 1.1).translate(s * 0.8, 0.98, -0.02), 0xd5dbe6]])],
  wolfhelm: () => [dome(0x77695d, 0.73), nape(0x5f554d, 0.75, 0.2, 0.73, 0.8), ...both(s => [[new T.ConeGeometry(0.17, 0.42, 4).rotateZ(-s * 0.25).translate(s * 0.38, 1.36, -0.04), 0x5f554d], [new T.ConeGeometry(0.09, 0.26, 4).rotateZ(-s * 0.25).translate(s * 0.38, 1.33, 0.05), 0xd8b8a0], gem(0xffd45e, s * 0.24, 1.08, 0.62, 0.07), [new T.ConeGeometry(0.045, 0.18, 4).rotateX(3.1416).translate(s * 0.15, 0.76, 0.92), 0xf3ead2]]), [new T.BoxGeometry(0.4, 0.22, 0.46).rotateX(0.15).translate(0, 0.94, 0.8), 0x8b7f73], [new T.SphereGeometry(0.09, 7, 5).translate(0, 1, 1.04), 0x2b2420]],
  starhelm: () => [rim(0xffd45e, 0.88, 0.66, 0.045), [new T.TorusGeometry(0.2, 0.05, 5, 14, 4.2).rotateZ(-0.53).translate(0, 1.18, 0.7), 0xffd45e], gem(0xffffff, 0, 1.18, 0.7, 0.1), ...both(s => [gem(0xb8a0ff, s * 0.34, 1.02, 0.62, 0.09), gem(0xffe58a, s * 0.58, 0.98, 0.34, 0.07)])],
  frosthelm: () => [rim(0xe6f3fb, 0.84, 0.67, 0.08), ...ring(9, (a, k) => [new T.ConeGeometry(0.1, k % 2 ? 0.36 : 0.56, 4).translate(0, k % 2 ? 1.02 : 1.12, 0.67).rotateX(-0.06).rotateY(a), k % 2 ? 0x6cc4f0 : 0xbfeaff])],
  duskhelm: () => [dome(0x4a4370, 0.75, 1.5, 1.02), nape(0x4a4370, 0.66, 0.05, 0.75, 0.82), [new T.TorusGeometry(0.7, 0.07, 5, 16, 3.5).rotateZ(-0.18).translate(0, 0.62, 0.34), 0x332d52], [new T.ConeGeometry(0.2, 0.5, 6).rotateX(-1.9).translate(0, 1.1, -0.78), 0x4a4370], gem(0x9d7bff, 0, 1.28, 0.44, 0.09)],
  hunthelm: () => [[new T.CylinderGeometry(0.3, 0.68, 0.46, 10).scale(1, 1, 1.08).translate(0, 1.02, -0.06), 0x4f7a3c], [new T.CylinderGeometry(0.7, 0.8, 0.09, 12).scale(1, 1, 1.14).translate(0, 0.8, 0), 0x3a5a2c], rim(0x7a4a26, 0.88, 0.63, 0.05), ...both(s => [[new T.CylinderGeometry(0.03, 0.05, 0.5, 5).rotateZ(-s * 0.7).translate(s * 0.5, 1.3, -0.02), 0xe6d5b0], [new T.ConeGeometry(0.04, 0.32, 5).rotateZ(s * 0.2).translate(s * 0.64, 1.52, -0.02), 0xe6d5b0]])],
  stoneface: () => [dome(0x9a948a, 0.72), nape(0x8a847a, 0.7, 0.16, 0.72, 0.76), [new T.BoxGeometry(0.98, 0.17, 0.2).rotateX(0.12).translate(0, 0.86, 0.68), 0x7d776d], [new T.BoxGeometry(0.15, 0.36, 0.12).translate(0, 0.66, 0.77), 0xada79b], ...both(s => [[new T.BoxGeometry(0.2, 0.44, 0.13).rotateY(s * 0.6).translate(s * 0.52, 0.4, 0.5), 0xada79b], [new T.BoxGeometry(0.16, 0.26, 0.2).translate(s * 0.72, 0.66, -0.02), 0x7d776d], [new T.BoxGeometry(0.03, 0.34, 0.03).rotateZ(s * 0.6).translate(s * 0.24, 1.16, 0.44), 0x5f5a52]]), [new T.SphereGeometry(0.2, 7, 4).scale(1.2, 0.4, 1).translate(-0.3, 1.2, -0.12), 0x6f9a4a], [new T.SphereGeometry(0.13, 7, 4).scale(1.2, 0.5, 1).translate(0.4, 1.1, -0.3), 0x5a8040]],
  highbrow: () => [dome(0xf7f0d8), rim(0xe0ac3a), gem(0xc8402e, 0, 0.96, 0.7, 0.11), ...both(s => [0, 1, 2].map((k): Piece => [new T.BoxGeometry(0.06, 0.5 - k * 0.1, 0.18).rotateX(-0.5 - k * 0.3).translate(s * 0.74, 1.12 - k * 0.12, -0.12 - k * 0.14), k % 2 ? 0xe0ac3a : 0xffffff]))],
};
/** Ajuste a la cabeza: cuánto encoge y cuánto baja cada casco. */
const FIT: Record<string, [number, number]> = { band: [0.9, -0.1], starhelm: [0.9, -0.12], frosthelm: [0.9, -0.12], cask: [0.93, -0.08], highbrow: [0.93, -0.08], stoneface: [0.95, -0.06], hunthelm: [0.92, -0.1], siegehelm: [0.95, -0.06], wolfhelm: [0.95, -0.06], duskhelm: [0.95, -0.03] };
export const helmet = (id: string) => { const [k, y] = FIT[id] ?? [1, 0]; return fuse(HELMS[id]()).scale(k, k, k).translate(0, y + 0.3 * (1 - k), 0); };
/** Una bota, centrada en x = 0, con la punta hacia +z y el suelo en y = 0. */
const boot = (c: number, sole: number, h = 0.3, w = 0.15): Piece[] => [[new T.CylinderGeometry(w + 0.015, w, h, 9).translate(0, 0.08 + h / 2, -0.02), c], [new T.SphereGeometry(w + 0.01, 9, 5, 0, TAU, 0, 1.571).scale(1, 1.15, 1.45).translate(0, 0.03, 0.09), c], [new T.CylinderGeometry(w + 0.02, w + 0.02, 0.05, 9).scale(1, 1, 1.4).translate(0, 0.03, 0.08), sole]];
const cuff = (c: number, y: number, r = 0.185, h = 0.07): Piece => [new T.CylinderGeometry(r, r, h, 9).translate(0, y, -0.02), c];
export const BOOTS: Record<string, () => Piece[]> = {
  wraps: () => [...boot(0x7a5a40, 0x4a3626, 0.2), cuff(0xb09a78, 0.2, 0.17, 0.05), cuff(0xb09a78, 0.27, 0.172, 0.04)],
  greaves: () => [...boot(0x8a93a3, 0x4a4652, 0.32), cuff(0xd9a640, 0.4), [new T.BoxGeometry(0.14, 0.28, 0.05).translate(0, 0.26, 0.15), 0xc4ccd8]],
  striders: () => [...boot(0x8a5a30, 0x3f2a1a, 0.34), cuff(0xc99a5c, 0.41, 0.19, 0.1), [new T.BoxGeometry(0.09, 0.06, 0.04).translate(0, 0.22, 0.15), 0xffd45e]],
  siegeboots: () => [...boot(0x59616f, 0x33302f, 0.34, 0.165), cuff(0x7d8798, 0.42, 0.2, 0.08), [new T.ConeGeometry(0.09, 0.26, 4).rotateX(0.35).translate(0, 0.44, 0.17), 0xd5dbe6], [new T.ConeGeometry(0.07, 0.2, 5).rotateX(1.571).translate(0, 0.08, 0.37), 0xd5dbe6]],
  wolfboots: () => [...boot(0x5f554d, 0x2b2420, 0.28), ...ring(8, a => [new T.ConeGeometry(0.075, 0.2, 4).rotateX(2.6).translate(0, 0.36, 0.17).rotateY(a), 0x9a8b7c]), ...[-0.07, 0, 0.07].map((x): Piece => [new T.ConeGeometry(0.025, 0.1, 4).rotateX(1.571).translate(x, 0.05, 0.36), 0xf3ead2])],
  starboots: () => [...boot(0x2f3f8f, 0xffd45e, 0.16), [new T.ConeGeometry(0.07, 0.24, 6).rotateX(0.7).translate(0, 0.17, 0.36), 0x2f3f8f], gem(0xffe58a, 0, 0.3, 0.43, 0.06), cuff(0xffd45e, 0.25, 0.178, 0.04)],
  frostboots: () => [...boot(0x9fd4ec, 0x4a7a98, 0.28), [new T.TorusGeometry(0.16, 0.06, 6, 12).rotateX(1.571).translate(0, 0.37, -0.02), 0xffffff], gem(0x6cc4f0, 0, 0.24, 0.17, 0.07)],
  duskboots: () => [...boot(0x4a4370, 0x14121e, 0.36), cuff(0x9d7bff, 0.3, 0.172, 0.03), cuff(0x9d7bff, 0.18, 0.168, 0.03), [new T.ConeGeometry(0.17, 0.16, 6, 1, true).rotateX(3.1416).translate(0, 0.42, -0.02), 0x3b3658]],
  huntboots: () => [...boot(0x4f7a3c, 0x54331d, 0.3), cuff(0x7a4a26, 0.38, 0.185, 0.08), cuff(0x7a4a26, 0.14, 0.17, 0.04), [new T.ConeGeometry(0.05, 0.22, 3).rotateZ(-0.5).translate(0.19, 0.44, 0), 0xf4e6c0]],
  longroad: () => [...boot(0xf7f0d8, 0xe0ac3a, 0.34), cuff(0xe0ac3a, 0.41), ...both(s => [0, 1].map((k): Piece => [new T.BoxGeometry(0.03, 0.09, 0.24 - k * 0.07).rotateX(0.5).translate(s * 0.19, 0.24 + k * 0.09, -0.12), 0xffffff]))],
};
/** Junta las partes en una sola malla con el color en los vértices. */
export function fuse(all: Piece[]): T.BufferGeometry {
  const c = new T.Color(), out = all.map(([g, hex]) => { const p = g.index ? g.toNonIndexed() : g; p.deleteAttribute('uv'); p.computeVertexNormals(); const n = p.getAttribute('position').count, a = new Float32Array(n * 3); c.set(hex); for (let i = 0; i < n; i++) c.toArray(a, i * 3); p.setAttribute('color', new T.BufferAttribute(a, 3)); return give(p, g.type === 'OctahedronGeometry' ? KIND.gem : classify(p, (_, o) => o.copy(c), 'body')); });
  const g = mergeGeometries(out); out.forEach(x => x.dispose()); return g;
}
/** Figura suelta de un casco o un par de botas, para iconos y para el botín en el suelo. */
export function gearFigure(id: string): T.Mesh {
  const g = HELMS[id] ? helmet(id) : fuse([...BOOTS[id]().map(([q, c]): Piece => [q.translate(-0.24, 0, 0), c]), ...BOOTS[id]().map(([q, c]): Piece => [q.rotateY(0.25).translate(0.24, 0, -0.1), c])]);
  return new T.Mesh(g, surface({ both: true, body: true }));
}
