import * as T from 'three';
import { MeshoptSimplifier } from 'three/addons/libs/meshopt_simplifier.module.js';
import { SHINY } from './mirror';

/** Niveles de detalle: una sola geometría con tres listas de triángulos seguidas. Se elige cuál se dibuja en cada pasada. */
interface Level { start: number; count: number }
export const simplifier: Promise<void> = MeshoptSimplifier.ready;
export function levels(g: T.BufferGeometry): T.BufferGeometry {
  if (g.userData.levels || !g.index || !MeshoptSimplifier.supported) return g;
  const p = g.getAttribute('position'), pos = p.array instanceof Float32Array && !(p as T.InterleavedBufferAttribute).isInterleavedBufferAttribute ? p.array : Float32Array.from({ length: p.count * 3 }, (_, i) => p.getComponent(Math.floor(i / 3), i % 3)), full = Uint32Array.from(g.index.array), n = full.length, target = (k: number) => Math.floor(n * k / 3) * 3;
  // De cerca, todo. A la distancia de juego, la mitad con un error que no se aprecia. Lejos, en la sombra y en el reflejo, una cuarta parte.
  let mid: Uint32Array, far: Uint32Array; try { [mid] = MeshoptSimplifier.simplify(full, pos, 3, target(0.5), 0.012, ['Permissive']); [far] = MeshoptSimplifier.simplifySloppy(full, pos, 3, null, target(0.24), 0.06); } catch { return g; }
  if (far.length < 60 || far.length > mid.length) far = mid;
  const all = new (p.count > 65535 ? Uint32Array : Uint16Array)(n + mid.length + far.length); all.set(full); all.set(mid, n); all.set(far, n + mid.length); g.setIndex(new T.BufferAttribute(all, 1));
  g.userData.levels = [{ start: 0, count: n }, { start: n, count: mid.length }, { start: n + mid.length, count: far.length }] satisfies Level[]; g.setDrawRange(0, n); return g;
}
const A = new T.Vector3(), B = new T.Vector3();
/** Alto aparente del personaje en pantalla: con mucho zoom, todo el detalle; en juego, el medio; de lejos, el simple. */
const pick = (o: T.Object3D, cam: T.Camera): 0 | 1 | 2 => { if (cam.layers.mask === 1 << SHINY) return 2; const c = cam as T.PerspectiveCamera, d = A.setFromMatrixPosition(o.matrixWorld).distanceTo(B.setFromMatrixPosition(cam.matrixWorld)) * Math.tan((c.fov ?? 45) * Math.PI / 360); return d < 5 ? 0 : d < 13 ? 1 : 2; };
const use = (g: T.BufferGeometry, k: number) => { const l = (g.userData.levels as Level[])[k]; g.setDrawRange(l.start, l.count); };
/** Engancha la elección a la malla. La sombra siempre usa la lista más corta. */
export function detailed(m: T.Mesh) {
  if (!m.geometry.userData.levels) return m;
  m.onBeforeRender = (_r, _s, cam) => use(m.geometry, pick(m, cam)); m.onAfterRender = () => use(m.geometry, 0); m.onBeforeShadow = () => use(m.geometry, 2); m.onAfterShadow = () => use(m.geometry, 0); return m;
}
