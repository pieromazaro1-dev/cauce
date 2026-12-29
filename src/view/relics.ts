import * as T from 'three';
import { baseOf } from '../core/data';
import type { Hero } from '../core/hero';
import { Actor, prop } from './assets';

/** Amuletos y mochilas hechos por código: ningún paquete gratuito traía piezas a juego. */
type Bit = [T.BufferGeometry, number, number?, number?, number?];
const cord: Bit = [new T.TorusGeometry(0.5, 0.035, 5, 24), 0x8a5a34, 0, 0.55];
const GEAR: Record<string, () => Bit[]> = {
  tooth: () => [cord, [new T.ConeGeometry(0.2, 0.75, 7).rotateZ(3.1416), 0xeef2fa, 0, -0.25], [new T.CylinderGeometry(0.22, 0.22, 0.14, 8), 0x9aa6bb, 0, 0.1]],
  bell: () => [cord, [new T.CylinderGeometry(0.14, 0.4, 0.55, 12), 0xe0ac3a, 0, -0.2], [new T.SphereGeometry(0.15, 10, 6), 0xffd45e, 0, 0.08], [new T.SphereGeometry(0.1, 8, 6), 0x7a5620, 0, -0.52]],
  ring: () => [[new T.TorusGeometry(0.42, 0.09, 8, 28), 0xe0ac3a, 0, -0.1], [new T.OctahedronGeometry(0.24), 0xe0455e, 0, 0.45]],
  pierced: () => [cord, [new T.RingGeometry(0.13, 0.42, 4 * 6).toNonIndexed(), 0xffd45e, 0, -0.25, 0.06], [new T.TorusGeometry(0.42, 0.06, 6, 24), 0xc08a24, 0, -0.25], [new T.TorusGeometry(0.14, 0.04, 6, 4), 0xc08a24, 0, -0.25]],
  claw: () => [cord, ...[-0.24, 0, 0.24].map((x): Bit => [new T.ConeGeometry(0.1, 0.62, 5).rotateZ(3.1416 + x * 1.2), 0x3a3648, x, -0.32]), [new T.BoxGeometry(0.72, 0.16, 0.16), 0xc0434a, 0, 0.05]],
  feather: () => [cord, [new T.SphereGeometry(0.3, 8, 6).scale(0.62, 1.75, 0.2).rotateZ(0.3), 0xf1e3c4, 0, -0.25], [new T.CylinderGeometry(0.025, 0.025, 1.2, 5).rotateZ(0.3), 0x8a5a34, 0, -0.3, 0.09], [new T.SphereGeometry(0.1, 6, 5).scale(1, 0.6, 0.6), 0x8a6a48, 0.1, -0.55, 0.05]],
  sack: () => [[new T.SphereGeometry(0.55, 12, 8).scale(1, 0.95, 0.85), 0xc9a066, 0, -0.18], [new T.CylinderGeometry(0.34, 0.18, 0.3, 10), 0xb58a50, 0, 0.45], [new T.TorusGeometry(0.2, 0.05, 6, 14).rotateX(1.571), 0x7a4a26, 0, 0.31]],
  frame: () => [[new T.BoxGeometry(0.8, 0.85, 0.4), 0x8a5a34, 0, -0.1], ...[-0.45, 0.45].map((x): Bit => [new T.BoxGeometry(0.09, 1.4, 0.09), 0x5b3a20, x, 0]), [new T.CylinderGeometry(0.17, 0.17, 1.05, 10).rotateZ(1.571), 0x4f8fa8, 0, 0.5, 0.05], [new T.BoxGeometry(0.86, 0.1, 0.46), 0xd9a640, 0, -0.1]],
  satchel: () => [[new T.TorusGeometry(0.42, 0.045, 5, 20, 3.1416), 0x6b4326, 0, 0.15], [new T.BoxGeometry(0.95, 0.65, 0.3), 0xa0622f, 0, -0.2], [new T.BoxGeometry(1, 0.36, 0.36), 0x7f4a22, 0, -0.03], [new T.BoxGeometry(0.16, 0.18, 0.4), 0xffd45e, 0, -0.2]],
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
  key.position.set(2, 3, 4); s.add(new T.HemisphereLight(0xffffff, 0x665577, 2.2), key, hold); s.background = new T.Color(0x2c2440);
  const cam = new T.OrthographicCamera(-1, 1, 1, -1, 0.1, 40);
  if (b.slot === 'armor') { actor = new Actor(hero, { armor: base }); actor.root.scale.setScalar(1); actor.root.rotation.y = 0.35; actor.play('Idle'); actor.update(0.4); hold.add(actor.root); half = 0.72; cam.position.set(0, 0.92, 10); }
  else {
    if (b.weapon) { const w = b.weapon, main = prop('armas', w.model), two = w.shield; if (w.model.startsWith('crossbow')) flat(main); else main.rotation.y = 0.35; hold.add(main); if (two) { const o = prop('armas', two); if (two === w.model) { flat(o); main.position.x -= 0.42; o.position.x += 0.42; o.position.y -= 0.3; } else { o.position.set(0.25, 0.25, -0.35); o.rotation.y = 0.3; } hold.add(o); } if (w.model[0] === '~') main.rotation.y = 0; hold.rotation.z = w.model === 'spellbook_open' ? 0 : -0.72; if (w.model === 'spellbook_open') hold.rotation.x = 0.7; }
    else { hold.add(model(id)); hold.rotation.set(0.12, -0.45, 0); }
    hold.updateMatrixWorld(true); box.setFromObject(hold, true); const c = box.getCenter(new T.Vector3()), z = box.getSize(new T.Vector3()); half = Math.max(z.x, z.y) / 2 * 1.12; cam.position.set(c.x, c.y, c.z + 15);
  }
  cam.left = cam.bottom = -half; cam.right = cam.top = half; cam.updateProjectionMatrix();
  const out = snap(renderer, s, cam, size);
  actor?.dispose(); if (GEAR[id]) hold.traverse(o => { const m = o as T.Mesh; if (m.isMesh && m.geometry !== cord[0]) { m.geometry.dispose(); (m.material as T.Material).dispose(); } }); return out;
}
