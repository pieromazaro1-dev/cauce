import * as T from 'three';
import type { Profile } from '../core/profile';
import { Rng } from '../core/rng';
import { ARCH } from '../core/village';
import { hasWork } from '../core/works';
import type { Motes } from './alive';
import { LIT, surface } from './surface';
import { join, type Bit } from './tools';

const CHERRY = [[-9.6, 4.6, 1], [6.9, 0.3, 0.9], [-3.4, 13, 1], [3.9, 13.6, 1], [-14.6, 9.4, 1.15], [13.4, 1.6, 1.15]] as const;
/** Obras de adorno de la aldea, hechas por código. Todas van en una sola malla: una llamada de dibujo. */
export function works(group: T.Group, p: Profile, ropes: readonly (readonly [number, number, number, number])[]) {
  const out: Bit[] = [], r = new Rng(31);
  if (hasWork(p, 'garden')) for (let k = 0; k < 44; k++) {
    // Se deja libre el lado por el que se llega al pozo.
    const a = r.range(0.75, 5.53), d = r.range(1.75, 2.35), x = Math.sin(a) * d, z = Math.cos(a) * d, h = r.range(0.28, 0.5); out.push([new T.CylinderGeometry(0.025, 0.03, h, 4).translate(x, h / 2, z), 0x5a9a48], [new T.IcosahedronGeometry(r.range(0.09, 0.14), 0).translate(x, h, z), [0xf07a9a, 0xffd45e, 0xf6f0ff, 0x9a86f0][r.int(4)]]);
  }
  if (hasWork(p, 'lights')) for (const [x1, z1, x2, z2] of ropes) { const n = Math.round(Math.hypot(x2 - x1, z2 - z1) / 1.05); for (let k = 0; k < n; k++) {
    const q = (k + 0.5) / n, x = x1 + (x2 - x1) * q, z = z1 + (z2 - z1) * q, y = 2.95 - Math.sin(q * Math.PI) * 0.55 - 0.42; out.push([new T.SphereGeometry(0.17, 8, 6).scale(1, 1.2, 1).translate(x, y, z), k % 2 ? LIT : 0xff9a5c], [new T.CylinderGeometry(0.07, 0.07, 0.05, 6).translate(x, y + 0.21, z), 0x6a4630], [new T.CylinderGeometry(0.012, 0.012, 0.2, 3).translate(x, y + 0.32, z), 0x6a4630]);
  } }
  if (hasWork(p, 'cherry')) for (const [x, z, q] of CHERRY) {
    out.push([new T.CylinderGeometry(0.11, 0.2, 1.5, 6).translate(0, 0.75, 0).scale(q, q, q).translate(x, 0, z), 0x6a4038]);
    for (const [dx, y, dz, s] of [[0, 2.05, 0, 0.82], [0.58, 1.7, 0.2, 0.56], [-0.55, 1.75, 0.15, 0.58], [0.1, 1.65, 0.6, 0.52], [-0.05, 1.7, -0.6, 0.55], [0.15, 2.6, 0.05, 0.5]] as const) out.push([new T.IcosahedronGeometry(s, 1).rotateY(x + dx).translate(dx, y, dz).scale(q, q, q).translate(x, 0, z), [0xff9ec8, 0xffb8d8, 0xf786b6][r.int(3)]]);
  }
  if (hasWork(p, 'stones')) for (let k = 0; k < p.names.length; k++) { const x = 9.5 + (k % 2) * 0.95, z = 4 + k * 1.05; out.push([new T.BoxGeometry(0.66, 1.2, 0.26).rotateY(0.1 * (k - 2)).translate(x, 0.6, z), 0xaaa6b8], [new T.CylinderGeometry(0.33, 0.33, 0.26, 12, 1, false, 0, Math.PI).rotateX(Math.PI / 2).rotateZ(Math.PI / 2).rotateY(0.1 * (k - 2)).translate(x, 1.2, z), 0xaaa6b8], [new T.BoxGeometry(0.38, 0.08, 0.3).translate(x, 0.98, z), LIT], [new T.BoxGeometry(0.26, 0.06, 0.3).translate(x, 0.78, z), LIT]); }
  if (hasWork(p, 'arch')) {
    const [w, z] = ARCH; for (const s of [-1, 1]) out.push([new T.CylinderGeometry(0.2, 0.27, 3.5, 8).translate(s * w, 1.75, z), 0xd9a640], [new T.CylinderGeometry(0.4, 0.46, 0.4, 8).translate(s * w, 0.2, z), 0x8d889c], [new T.SphereGeometry(0.2, 8, 6).translate(s * (w + 0.55), 4.12, z), LIT]);
    out.push([new T.BoxGeometry(w * 2 + 1.5, 0.28, 0.42).translate(0, 3.72, z), 0xe6b84a], [new T.BoxGeometry(w * 2 + 0.3, 0.18, 0.3).translate(0, 3.05, z), 0xb98528], [new T.CylinderGeometry(0.42, 0.42, 0.16, 16).rotateX(Math.PI / 2).translate(0, 3.42, z), 0xffd45e], [new T.CylinderGeometry(0.2, 0.2, 0.2, 12).rotateX(Math.PI / 2).translate(0, 3.42, z), 0x8a5f18]);
  }
  if (!out.length) return; const m = new T.Mesh(join(out), surface({ flat: true })); m.castShadow = m.receiveShadow = true; m.userData.own = true; group.add(m);
}
export const petals = (air: Motes) => air.put('leaf', 30, [-15, 14, 2.5, 5.5, -10, 13], { life: 9, size: 0.15, color: [0xffb8d8, 0xffd8e8], vel: [0.6, -0.42, 0.3], wander: 0.6 });
