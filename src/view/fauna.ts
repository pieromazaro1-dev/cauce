import * as T from 'three';
import { Rng } from '../core/rng';
import type { Room } from '../core/room';
import { bridgeFree } from '../core/village';
import { surface } from './surface';
import { join, type Bit } from './tools';

type Home = 'village' | Room['place'];
const ball = (r: number, x: number, y: number, z: number, sx = 1, sy = 1, sz = 1) => new T.IcosahedronGeometry(r, 1).scale(sx, sy, sz).translate(x, y, z), cone = (r: number, h: number, x: number, y: number, z: number, tilt = 0) => new T.ConeGeometry(r, h, 5).rotateX(tilt).translate(x, y, z);
/** Animal pequeño de cada sitio, mirando hacia +z. `hop`: salta; si no, corre pegado al suelo. */
const KINDS: Record<Home, { bits: () => Bit[]; n: number; hop: number; speed: number; size: number }> = {
  village: { n: 6, hop: 0.05, speed: 1.1, size: 1, bits: () => [[ball(0.2, 0, 0.26, 0, 0.85, 0.85, 1.15), 0xf2e6d0], [ball(0.11, 0, 0.46, 0.17), 0xf2e6d0], [cone(0.04, 0.11, 0, 0.45, 0.31, 1.57), 0xe8a030], [ball(0.05, 0, 0.57, 0.17, 0.5, 1, 1.3), 0xd0382c], [cone(0.1, 0.26, 0, 0.38, -0.24, -0.7), 0x8a5a3a], [new T.BoxGeometry(0.03, 0.14, 0.03).translate(0.07, 0.07, 0), 0xe8a030], [new T.BoxGeometry(0.03, 0.14, 0.03).translate(-0.07, 0.07, 0), 0xe8a030]] },
  forest: { n: 4, hop: 0.28, speed: 3, size: 1, bits: () => [[ball(0.18, 0, 0.18, 0, 0.9, 0.9, 1.25), 0xb08a62], [ball(0.12, 0, 0.32, 0.2), 0xb08a62], [ball(0.05, 0.05, 0.5, 0.15, 0.6, 2.4, 0.5), 0xc8a07a], [ball(0.05, -0.05, 0.5, 0.15, 0.6, 2.4, 0.5), 0xc8a07a], [ball(0.07, 0, 0.22, -0.24), 0xf8f4ec]] },
  ruins: { n: 5, hop: 0, speed: 3.6, size: 1, bits: () => [[ball(0.09, 0, 0.07, 0, 1, 0.6, 2.2), 0x9a8a4a], [ball(0.07, 0, 0.09, 0.24, 1, 0.7, 1.2), 0xb09a50], [new T.ConeGeometry(0.06, 0.45, 5).rotateX(-1.571).translate(0, 0.06, -0.38), 0x8a7a40], ...[1, -1].flatMap((s): Bit[] => [[new T.BoxGeometry(0.16, 0.02, 0.03).translate(s * 0.13, 0.03, 0.1), 0x8a7a40], [new T.BoxGeometry(0.16, 0.02, 0.03).translate(s * 0.13, 0.03, -0.12), 0x8a7a40]])] },
  crypt: { n: 4, hop: 0.02, speed: 2.8, size: 1, bits: () => [[ball(0.11, 0, 0.1, 0, 0.9, 0.85, 1.6), 0x6a6474], [ball(0.07, 0, 0.1, 0.2, 0.9, 0.9, 1.3), 0x7a7486], [ball(0.04, 0.05, 0.17, 0.17, 1, 1, 0.4), 0xc89aa0], [ball(0.04, -0.05, 0.17, 0.17, 1, 1, 0.4), 0xc89aa0], [new T.ConeGeometry(0.02, 0.4, 4).rotateX(-1.571).translate(0, 0.07, -0.34), 0xc89aa0]] },
  mines: { n: 4, hop: 0.34, speed: 2.4, size: 1, bits: () => [[ball(0.14, 0, 0.12, 0, 1.1, 0.75, 1.15), 0x4f8a6a], [ball(0.045, 0.07, 0.23, 0.1), 0xe8e08a], [ball(0.045, -0.07, 0.23, 0.1), 0xe8e08a], [ball(0.07, 0.13, 0.07, -0.08, 0.7, 0.8, 1.5), 0x437a5c], [ball(0.07, -0.13, 0.07, -0.08, 0.7, 0.8, 1.5), 0x437a5c]] },
  palace: { n: 3, hop: 0.02, speed: 3, size: 0.9, bits: () => [[ball(0.1, 0, 0.09, 0, 0.9, 0.9, 1.5), 0xe8e2f0], [ball(0.065, 0, 0.1, 0.18), 0xf4eef8], [ball(0.05, 0.05, 0.17, 0.14, 1, 1, 0.4), 0xf0b8c0], [ball(0.05, -0.05, 0.17, 0.14, 1, 1, 0.4), 0xf0b8c0], [new T.ConeGeometry(0.018, 0.36, 4).rotateX(-1.571).translate(0, 0.06, -0.3), 0xf0b8c0]] },
};
/** Corral de la aldea: a los lados del camino, lejos de puertas y mostradores. */
const YARD: [number, number][] = [[-3.4, 9.4], [-2.2, 9.9], [-4, 10.6], [6.2, 8.4], [-11.6, 0.2], [2.9, 5]];
/** Animales que picotean, corretean y se apartan del héroe. No estorban, no se pueden golpear y no salen ante un jefe. */
export function fauna(room: Room, seed: number, floor: (x: number, z: number) => number): { mesh: T.InstancedMesh; tick: (t: number, dt: number) => void } | undefined {
  if (room.type === 'boss' || room.run?.prologue) return; const home = room.type === 'village' && !room.region, k = KINDS[home ? 'village' : room.region ?? room.place], r = new Rng(seed + 5), mesh = new T.InstancedMesh(join(k.bits(), 'body'), surface({ flat: true, body: true }), k.n); mesh.castShadow = true; mesh.frustumCulled = false; mesh.userData.own = true;
  const shut = (x: number, z: number) => Math.abs(x) > room.hw - 0.3 || Math.abs(z) > room.hd - 0.3 || room.blockedAt(x, z, 0.3) || !!room.tide?.wet(x, z) || home && !bridgeFree(x, z);
  const all = Array.from({ length: k.n }, (_, i) => { let x = 0, z = 0; for (let j = 0; j < 30; j++) { [x, z] = home ? [YARD[i][0] + r.range(-0.3, 0.3), YARD[i][1] + r.range(-0.3, 0.3)] : [(r.next() < 0.5 ? -1 : 1) * r.range(room.hw * 0.55, room.hw - 0.6), r.range(-room.hd + 1.5, room.hd - 3)]; if (!shut(x, z)) break; } return { x, z, hx: x, hz: z, a: r.range(0, 6.28), to: r.range(0, 6.28), go: 0, wait: r.range(0.3, 3), fear: 0, step: r.next() * 6, y: floor(x, z), s: k.size * r.range(0.85, 1.12) }; });
  const m = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler(0, 0, 0, 'YXZ'), v = new T.Vector3(), s = new T.Vector3();
  const tick = (t: number, dt: number) => { all.forEach((c, i) => {
    const dx = c.x - room.hero.x, dz = c.z - room.hero.z, near = Math.hypot(dx, dz); if (near < 2.3 && c.fear <= 0) { c.fear = 0.9 + r.next() * 0.5; c.to = Math.atan2(dx, dz) + r.range(-0.5, 0.5); }
    c.fear = Math.max(0, c.fear - dt); if (c.fear <= 0) { if (c.go > 0) c.go -= dt; else if ((c.wait -= dt) <= 0) { const far = Math.hypot(c.x - c.hx, c.z - c.hz); c.to = far > 2.2 ? Math.atan2(c.hx - c.x, c.hz - c.z) : c.to + r.range(-1.6, 1.6); c.go = r.range(0.4, 1.2); c.wait = r.range(1, 3.6); } }
    const run = c.fear > 0, moving = run || c.go > 0, sp = moving ? k.speed * (run ? 1.7 : 0.5) : 0; c.a += Math.atan2(Math.sin(c.to - c.a), Math.cos(c.to - c.a)) * Math.min(1, dt * 9);
    if (sp) { const nx = c.x + Math.sin(c.a) * sp * dt, nz = c.z + Math.cos(c.a) * sp * dt; if (shut(nx, nz)) c.to = c.a + 1.7 + r.next(); else { c.x = nx; c.z = nz; } c.step += dt * (run ? 15 : 9); }
    // Quieto: respira y, cada poco, agacha la cabeza a por algo.
    const peck = moving ? 0 : Math.max(0, Math.sin(t * 1.3 + i * 2.1)) ** 6 * (0.35 + 0.35 * Math.abs(Math.sin(t * 9 + i))), up = sp ? Math.abs(Math.sin(c.step * 0.5)) * k.hop : 0, breath = 1 + Math.sin(t * 3.1 + i * 1.7) * 0.025; c.y += (floor(c.x, c.z) - c.y) * Math.min(1, dt * 12);
    mesh.setMatrixAt(i, m.compose(v.set(c.x, c.y + up, c.z), q.setFromEuler(e.set(peck - up * 0.9, c.a + (k.hop < 0.05 && sp ? Math.sin(c.step) * 0.16 : 0), 0)), s.set(c.s * breath, c.s * (2 - breath) * (1 + up * 0.4), c.s)));
  }); mesh.instanceMatrix.needsUpdate = true; }; tick(0, 0); return { mesh, tick };
}
