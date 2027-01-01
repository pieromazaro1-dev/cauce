import * as T from 'three';
import { plain } from './surface';
import { baseOf } from '../core/data';
import type { Hero } from '../core/hero';
import { Actor, prop } from './assets';
import { gearFigure } from './wear';

/** Amuletos y mochilas hechos por código: ningún paquete gratuito traía piezas a juego. */
type Bit = [T.BufferGeometry, number, number?, number?, number?];
const cord: Bit = [new T.TorusGeometry(0.5, 0.035, 5, 24), 0x8a5a34, 0, 0.55];
/** Cada accesorio y mochila, también los legendarios, tiene la suya. */
export const GEAR: Record<string, () => Bit[]> = {
  tooth: () => [cord, [new T.ConeGeometry(0.2, 0.75, 7).rotateZ(3.1416), 0xeef2fa, 0, -0.25], [new T.CylinderGeometry(0.22, 0.22, 0.14, 8), 0x9aa6bb, 0, 0.1]],
  bell: () => [cord, [new T.CylinderGeometry(0.14, 0.4, 0.55, 12), 0xe0ac3a, 0, -0.2], [new T.SphereGeometry(0.15, 10, 6), 0xffd45e, 0, 0.08], [new T.SphereGeometry(0.1, 8, 6), 0x7a5620, 0, -0.52]],
  ring: () => [[new T.TorusGeometry(0.42, 0.09, 8, 28), 0xe0ac3a, 0, -0.1], [new T.OctahedronGeometry(0.24), 0xe0455e, 0, 0.45]],
  pierced: () => [cord, [new T.RingGeometry(0.13, 0.42, 4 * 6).toNonIndexed(), 0xffd45e, 0, -0.25, 0.06], [new T.TorusGeometry(0.42, 0.06, 6, 24), 0xc08a24, 0, -0.25], [new T.TorusGeometry(0.14, 0.04, 6, 4), 0xc08a24, 0, -0.25]],
  claw: () => [cord, ...[-0.24, 0, 0.24].map((x): Bit => [new T.ConeGeometry(0.1, 0.62, 5).rotateZ(3.1416 + x * 1.2), 0x3a3648, x, -0.32]), [new T.BoxGeometry(0.72, 0.16, 0.16), 0xc0434a, 0, 0.05]],
  feather: () => [cord, [new T.SphereGeometry(0.3, 8, 6).scale(0.62, 1.75, 0.2).rotateZ(0.3), 0xf1e3c4, 0, -0.25], [new T.CylinderGeometry(0.025, 0.025, 1.2, 5).rotateZ(0.3), 0x8a5a34, 0, -0.3, 0.09], [new T.SphereGeometry(0.1, 6, 5).scale(1, 0.6, 0.6), 0x8a6a48, 0.1, -0.55, 0.05]],
  siegeseal: () => [cord, [new T.CylinderGeometry(0.42, 0.42, 0.12, 6).rotateX(1.571), 0x7d8798, 0, -0.25], [new T.BoxGeometry(0.16, 0.5, 0.1), 0xd5dbe6, 0, -0.25, 0.08], [new T.BoxGeometry(0.42, 0.14, 0.1), 0xd5dbe6, 0, -0.14, 0.08]],
  wolffang: () => [cord, [new T.ConeGeometry(0.17, 1, 6).rotateZ(3.35), 0xf3ead2, 0, -0.35], [new T.TorusGeometry(0.17, 0.07, 6, 12).rotateX(1.571), 0x77695d, 0.08, 0.05], [new T.ConeGeometry(0.07, 0.34, 5).rotateZ(3.1416), 0xe0d2b0, -0.3, 0.02], [new T.ConeGeometry(0.07, 0.34, 5).rotateZ(3.1416), 0xe0d2b0, 0.38, 0.02]],
  starcharm: () => [[new T.TorusGeometry(0.5, 0.05, 6, 28), 0xffd45e], [new T.TorusGeometry(0.42, 0.035, 6, 24).rotateY(1), 0xe0ac3a], [new T.TorusGeometry(0.42, 0.035, 6, 24).rotateX(1.1), 0xe0ac3a], [new T.IcosahedronGeometry(0.16, 0), 0xb8a0ff], [new T.TorusGeometry(0.1, 0.03, 5, 12), 0xffd45e, 0, 0.62]],
  frostcharm: () => [cord, ...[0, 1, 2].map((k): Bit => [new T.BoxGeometry(0.09, 0.9, 0.07).rotateZ(k * 1.047), 0xbfeaff, 0, -0.3]), ...[0, 1, 2, 3, 4, 5].map((k): Bit => [new T.OctahedronGeometry(0.1), 0x6cc4f0, Math.sin(k * 1.047) * 0.42, -0.3 + Math.cos(k * 1.047) * 0.42])],
  duskcharm: () => [cord, [new T.TorusGeometry(0.34, 0.1, 6, 20, 4.3).rotateZ(-0.6), 0xd8d0ff, 0, -0.25], [new T.OctahedronGeometry(0.11), 0x9d7bff, 0.12, -0.2]],
  huntcharm: () => [[new T.CylinderGeometry(0.5, 0.5, 0.16, 16).rotateX(1.571), 0xd8bf8c], [new T.CylinderGeometry(0.4, 0.4, 0.04, 16).rotateX(1.571), 0xfff6dc, 0, 0, 0.09], [new T.ConeGeometry(0.08, 0.34, 3).rotateZ(-0.6), 0xc8402e, 0.1, 0.14, 0.14], [new T.ConeGeometry(0.08, 0.34, 3).rotateZ(2.54), 0x4a4652, -0.1, -0.14, 0.14], [new T.TorusGeometry(0.1, 0.035, 5, 12), 0x7a4a26, 0, 0.58]],
  sack: () => [[new T.SphereGeometry(0.55, 12, 8).scale(1, 0.95, 0.85), 0xc9a066, 0, -0.18], [new T.CylinderGeometry(0.34, 0.18, 0.3, 10), 0xb58a50, 0, 0.45], [new T.TorusGeometry(0.2, 0.05, 6, 14).rotateX(1.571), 0x7a4a26, 0, 0.31]],
  frame: () => [[new T.BoxGeometry(0.8, 0.85, 0.4), 0x8a5a34, 0, -0.1], ...[-0.45, 0.45].map((x): Bit => [new T.BoxGeometry(0.09, 1.4, 0.09), 0x5b3a20, x, 0]), [new T.CylinderGeometry(0.17, 0.17, 1.05, 10).rotateZ(1.571), 0x4f8fa8, 0, 0.5, 0.05], [new T.BoxGeometry(0.86, 0.1, 0.46), 0xd9a640, 0, -0.1]],
  satchel: () => [[new T.TorusGeometry(0.42, 0.045, 5, 20, 3.1416), 0x6b4326, 0, 0.15], [new T.BoxGeometry(0.95, 0.65, 0.3), 0xa0622f, 0, -0.2], [new T.BoxGeometry(1, 0.36, 0.36), 0x7f4a22, 0, -0.03], [new T.BoxGeometry(0.16, 0.18, 0.4), 0xffd45e, 0, -0.2]],
  // Legendarios.
  nameless: () => [[new T.TorusGeometry(0.42, 0.09, 8, 28), 0xb4b0c4, 0, -0.1], [new T.TorusGeometry(0.17, 0.05, 6, 4).rotateZ(0.785), 0x8d88a2, 0, 0.47], [new T.BoxGeometry(0.06, 0.24, 0.2).rotateZ(0.5), 0x3a3550, 0.3, -0.4]],
  undertow: () => [[new T.TorusGeometry(0.42, 0.09, 8, 28), 0x2f7f9a, 0, -0.1], [new T.TorusGeometry(0.2, 0.08, 7, 16, 4.4).rotateZ(-0.5), 0x8fe0f0, 0, 0.52], [new T.SphereGeometry(0.08, 8, 6), 0xffffff, 0.27, 0.6], [new T.SphereGeometry(0.055, 8, 6), 0xffffff, 0.38, 0.42]],
  evergreen: () => [[new T.TorusGeometry(0.42, 0.08, 7, 28), 0x7a5a34, 0, -0.1], ...[-1, 1].map((s): Bit => [new T.SphereGeometry(0.2, 8, 6).scale(0.55, 1.5, 0.3).rotateZ(-s * 0.7), s > 0 ? 0x6fc25a : 0x4f9a44, s * 0.2, 0.55]), [new T.SphereGeometry(0.15, 8, 6).scale(0.5, 1.4, 0.3).rotateZ(1.2), 0x6fc25a, -0.42, -0.34, 0.1]],
  splitbell: () => [cord, ...[-1, 1].map((s): Bit => [new T.CylinderGeometry(0.14, 0.42, 0.58, 10, 1, false, s > 0 ? 0 : 3.1416, 3.1416).rotateZ(s * 0.22), s > 0 ? 0xe0ac3a : 0xb98426, s * 0.1, -0.24]), [new T.SphereGeometry(0.11, 8, 6), 0xff8a5c, 0, -0.56]],
  sundisc: () => [cord, [new T.CylinderGeometry(0.3, 0.3, 0.1, 18).rotateX(1.571), 0xffd45e, 0, -0.3], [new T.CylinderGeometry(0.15, 0.15, 0.06, 14).rotateX(1.571), 0xfff3c0, 0, -0.3, 0.06], ...Array.from({ length: 8 }, (_, k): Bit => [new T.ConeGeometry(0.08, 0.2, 4).rotateZ(-k * 0.785), 0xff9d3c, Math.sin(k * 0.785) * 0.42, -0.3 + Math.cos(k * 0.785) * 0.42])],
  kingsbane: () => [cord, [new T.CylinderGeometry(0.34, 0.3, 0.16, 12, 1, true), 0xffd45e, 0, 0], ...[-0.27, 0, 0.27].map((x): Bit => [new T.ConeGeometry(0.08, 0.24, 4), 0xffd45e, x, 0.18, 0.1]), ...[-0.2, 0.06, 0.3].map((x): Bit => [new T.ConeGeometry(0.1, 0.72, 5).rotateZ(3.1416 + x * 0.8), 0x8f2436, x, -0.42, 0.1])],
  ownname: () => [cord, [new T.CylinderGeometry(0.46, 0.46, 0.1, 20).rotateX(1.571), 0xfff0c0, 0, -0.3], [new T.TorusGeometry(0.46, 0.05, 6, 24), 0xe0ac3a, 0, -0.3], [new T.SphereGeometry(0.12, 8, 6).scale(0.75, 2, 0.3).rotateZ(-0.6), 0x8a4fc0, 0.06, -0.22, 0.09], [new T.ConeGeometry(0.035, 0.26, 4).rotateZ(2.54), 0x3a2050, -0.16, -0.5, 0.1]],
  bottomless: () => [[new T.TorusGeometry(0.42, 0.045, 5, 20, 3.1416), 0x4a3560, 0, 0.15], [new T.BoxGeometry(0.95, 0.65, 0.3), 0x5b3d7a, 0, -0.2], [new T.CylinderGeometry(0.33, 0.33, 0.04, 18).rotateX(1.571).scale(1, 0.75, 1), 0x120c20, 0, -0.18, 0.17], ...([[-0.14, -0.1, 0.06], [0.12, -0.24, 0.045], [0.06, -0.06, 0.03]] as const).map(([x, y, r]): Bit => [new T.OctahedronGeometry(r), 0xbfeaff, x, y, 0.22])],
  shortfuse: () => [[new T.BoxGeometry(0.95, 0.14, 0.5), 0x5b3a20, 0, -0.52], ...[-0.3, 0, 0.3].map((x): Bit => [new T.CylinderGeometry(0.15, 0.15, 0.85, 10), 0xc8402e, x, -0.1]), [new T.BoxGeometry(0.98, 0.1, 0.36), 0xe6d5b0, 0, -0.1], [new T.TorusGeometry(0.2, 0.03, 5, 12, 3.1416), 0xd8c4a0, 0.2, 0.34], [new T.OctahedronGeometry(0.13), 0xffd45e, 0.4, 0.38], [new T.OctahedronGeometry(0.08), 0xff8a3c, 0.5, 0.5]],
  paidoff: () => [[new T.TorusGeometry(0.42, 0.045, 5, 20, 3.1416), 0x33512f, 0, 0.15], [new T.BoxGeometry(0.95, 0.65, 0.3), 0x4f7a45, 0, -0.2], [new T.BoxGeometry(0.5, 0.52, 0.04), 0xfff6dc, 0, -0.14, 0.18], [new T.BoxGeometry(0.07, 0.18, 0.04).rotateZ(0.7), 0xc8402e, -0.1, -0.18, 0.22], [new T.BoxGeometry(0.07, 0.36, 0.04).rotateZ(-0.6), 0xc8402e, 0.06, -0.11, 0.22]],
};
function model(id: string): T.Object3D {
  const g = new T.Group(); for (const [geo, c, x = 0, y = 0, z = 0] of GEAR[id]()) { const m = new T.Mesh(geo, new T.MeshLambertMaterial({ color: c, side: T.DoubleSide })); m.position.set(x, y, z); g.add(m); } return g;
}
/** De luz lineal a los valores de una imagen normal: el búfer aparte no hace esa conversión. */
const SRGB = Uint8ClampedArray.from({ length: 256 }, (_, i) => { const v = i / 255; return (v <= 0.0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - 0.055) * 255; });
/** Foto de una escena sin tocar el tamaño del lienzo del juego: cambiarlo dos veces por icono daba tirones. */
function snap(renderer: T.WebGLRenderer, s: T.Scene, cam: T.Camera, size: number) {
  const rt = new T.WebGLRenderTarget(size, size, { samples: 4 }), px = new Uint8Array(size * size * 4), c = document.createElement('canvas'), x = c.getContext('2d')!; c.width = c.height = size;
  renderer.setRenderTarget(rt); renderer.render(s, cam); renderer.readRenderTargetPixels(rt, 0, 0, size, size, px); renderer.setRenderTarget(null); rt.dispose();
  const img = x.createImageData(size, size); for (let y = 0; y < size; y++) for (let i = 0; i < size * 4; i++) img.data[y * size * 4 + i] = i % 4 === 3 ? 255 : SRGB[px[(size - 1 - y) * size * 4 + i]];
  x.putImageData(img, 0, 0); return c.toDataURL('image/webp', 0.88);
}
/** Gira una pieza para verla por su cara más ancha: lo más largo hacia arriba y lo segundo a lo ancho. */
function flat(o: T.Object3D) {
  const z = new T.Box3().setFromObject(o).getSize(new T.Vector3()), ax = ([[z.x, new T.Vector3(1, 0, 0)], [z.y, new T.Vector3(0, 1, 0)], [z.z, new T.Vector3(0, 0, 1)]] as [number, T.Vector3][]).sort((a, b) => b[0] - a[0]);
  const up = ax[0][1], side = ax[1][1]; o.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(side, up, side.clone().cross(up)).invert());
}
/** Icono de un objeto sacado de su propia figura 3D. La armadura se ve puesta en el cuerpo de quien la llevaría. */
export function drawIcon(renderer: T.WebGLRenderer, base: string, hero: Hero, size = 104): string {
  const b = baseOf(base), id = b.from ?? base, s = new T.Scene(), box = new T.Box3(), key = new T.DirectionalLight(0xfff0dd, 2.6), hold = new T.Group(); let actor: Actor | undefined, half: number;
  key.position.set(2, 3, 4); s.add(new T.HemisphereLight(0xffffff, 0x665577, 2.2), key, hold); s.background = new T.Color(b.legend ? 0x5a3c10 : 0x2c2440);
  const cam = new T.OrthographicCamera(-1, 1, 1, -1, 0.1, 40);
  if (b.slot === 'armor') { actor = new Actor(hero, { wear: { armor: base } }); actor.root.scale.setScalar(1); actor.root.rotation.y = 0.35; actor.play('Idle'); actor.update(0.4); hold.add(actor.root); half = 0.68; cam.position.set(0, 0.84, 10); }
  else {
    if (b.weapon) { const w = b.weapon, main = prop('armas', w.model), two = w.shield; if (w.model.startsWith('crossbow')) flat(main); else main.rotation.y = 0.35; hold.add(main); if (two) { const o = prop('armas', two); if (two === w.model) { flat(o); main.position.x -= 0.42; o.position.x += 0.42; o.position.y -= 0.3; } else { o.position.set(0.25, 0.25, -0.35); o.rotation.y = 0.3; } hold.add(o); } if (w.model[0] === '~') main.rotation.y = 0; hold.rotation.z = w.model === 'spellbook_open' ? 0 : -0.72; if (w.model === 'spellbook_open') hold.rotation.x = 0.7; }
    else if (b.slot === 'helm' || b.slot === 'boots') { hold.add(gearFigure(base)); hold.rotation.set(0.22, b.slot === 'helm' ? -0.5 : -0.7, 0); }
    else { hold.add(model(GEAR[base] ? base : id)); hold.rotation.set(0.12, -0.45, 0); }
    hold.updateMatrixWorld(true); box.setFromObject(hold, true); const c = box.getCenter(new T.Vector3()), z = box.getSize(new T.Vector3()); half = Math.max(z.x, z.y) / 2 * 1.12; cam.position.set(c.x, c.y, c.z + 15);
  }
  plain(hold);
  // Una legendaria comparte forma con su pieza normal: fondo dorado y destellos propios la distinguen.
  if (b.legend) { const seed = [...base].reduce((n, c) => n * 31 + c.charCodeAt(0) >>> 0, 7); for (let k = 0; k < 4; k++) { const a = ((seed >> k * 5) % 32) / 32 * 1.4 + k * 1.571, m = new T.Mesh(new T.OctahedronGeometry(half * (0.06 + ((seed >> k * 3) % 4) * 0.018)).scale(0.55, 1.5, 0.55), new T.MeshBasicMaterial({ color: 0xffe9a0 })); m.position.set(cam.position.x + Math.sin(a) * half * 0.82, cam.position.y + Math.cos(a) * half * 0.8, cam.position.z - 3); s.add(m); } }
  cam.left = cam.bottom = -half; cam.right = cam.top = half; cam.updateProjectionMatrix();
  const out = snap(renderer, s, cam, size);
  actor?.dispose(); if (GEAR[id] || b.slot === 'helm' || b.slot === 'boots') hold.traverse(o => { const m = o as T.Mesh; if (m.isMesh && m.geometry !== cord[0]) { m.geometry.dispose(); (m.material as T.Material).dispose(); } }); return out;
}
