import * as T from 'three';
import { Rng } from '../core/rng';
import { ripple } from './alive';
import { surface } from './surface';
import { join, type Bit } from './tools';

/** Un cauce por el que nadar: dónde está el centro a cada paso `v`, y cuánto se pueden apartar. */
export interface Stream { at: (v: number) => [x: number, z: number]; from: number; to: number; wide: number; y: number; skip?: (v: number) => boolean }
const fish = (): Bit[] => [[new T.IcosahedronGeometry(0.16, 1).scale(0.5, 0.75, 1.5), 0xe88a50], [new T.IcosahedronGeometry(0.1, 1).scale(0.5, 0.6, 1.2).translate(0, -0.05, 0.06), 0xfff0dc], [new T.ConeGeometry(0.13, 0.2, 4).rotateX(Math.PI / 2).scale(0.35, 1.1, 1).translate(0, 0, -0.3), 0xd8703c], [new T.ConeGeometry(0.06, 0.15, 4).scale(0.4, 1, 1.2).translate(0, 0.14, 0), 0xd8703c]];
/** Peces de río: nadan a flor de agua y, de vez en cuando, saltan. No estorban ni se tocan. */
export function shoal(n: number, s: Stream, seed = 4): { mesh: T.InstancedMesh; move: (t: number) => void } {
  const r = new Rng(seed), mesh = new T.InstancedMesh(join(fish(), 'body'), surface({ flat: true, body: true }), n), m = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler(0, 0, 0, 'YXZ'), p = new T.Vector3(), k = new T.Vector3(), len = s.to - s.from; mesh.frustumCulled = false; mesh.userData.own = true;
  const all = Array.from({ length: n }, (_, i) => ({ v: s.from + (i + r.next()) / n * len, off: r.range(-1, 1) * s.wide, sp: r.range(0.5, 0.95) * (i % 3 ? 1 : -1), jump: r.range(3, 14), ph: r.next() * 6, size: r.range(1.5, 2), wet: false })); let was = -1;
  const move = (t: number) => { const dt = was < 0 ? 0 : Math.min(0.1, t - was); was = t; all.forEach((f, i) => {
    f.v += f.sp * dt; if (f.v > s.to) f.v = s.from; if (f.v < s.from) f.v = s.to; const [x, z] = s.at(f.v), [nx, nz] = s.at(f.v + Math.sign(f.sp) * 0.3), a = Math.atan2(nx - x, nz - z), side = f.off + Math.sin(t * 0.8 + f.ph) * 0.14;
    f.jump -= dt; if (f.jump < -0.75) f.jump = 5 + (Math.sin(t * 3.7 + f.ph) + 1) * 6; const up = f.jump < 0 && !s.skip?.(f.v) ? Math.sin(-f.jump / 0.75 * Math.PI) : 0, px = x + Math.cos(a) * side, pz = z - Math.sin(a) * side; if (up > 0 !== f.wet) { f.wet = up > 0; if (dt) ripple(px, pz, 0.8); }
    mesh.setMatrixAt(i, m.compose(p.set(px, s.y - 0.05 + up * 0.75, pz), q.setFromEuler(e.set(up ? Math.cos(-f.jump / 0.75 * Math.PI) * -0.9 : 0, a + Math.sin(t * 7 + f.ph) * 0.16, 0)), k.setScalar(s.skip?.(f.v) ? 0.001 : f.size)));
  }); mesh.instanceMatrix.needsUpdate = true; }; move(0); return { mesh, move };
}
