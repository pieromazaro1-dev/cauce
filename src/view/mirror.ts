import * as T from 'three';
import type { LAMPS } from './surface';

/** Objetos que se ven en los reflejos: decorado, personajes y llamas. Lo demás no gasta. */
export const SHINY = 1;
export const reflectable = <O extends T.Object3D>(o: O): O => { o.traverse(c => c.layers.enable(SHINY)); return o; };
/** Lo que leen el agua, el hielo y el suelo pulido. `level` es la altura del espejo; `power`, cero si no hay. */
export const GLASS = { mirror: { value: null as T.Texture | null }, mirrorAt: { value: new T.Matrix4() }, level: { value: 0 }, power: { value: 0 } };

/** Reflejo plano, pequeño y borroso a propósito, pintado uno de cada dos fotogramas. */
export class Mirror {
  private rt = new T.WebGLRenderTarget(4, 4, { type: T.HalfFloatType, generateMipmaps: true, minFilter: T.LinearMipmapLinearFilter }); private cam = new T.PerspectiveCamera(); 
  private plane = new T.Plane(); private clip = new T.Vector4(); private q = new T.Vector4(); private at = new T.Vector3(); private v = new T.Vector3();
  constructor() { GLASS.mirror.value = this.rt.texture; this.cam.layers.set(SHINY); this.cam.matrixAutoUpdate = true; }
  resize(w: number, h: number) { this.rt.setSize(Math.max(64, Math.round(w)), Math.max(64, Math.round(h))); }
  render(r: T.WebGLRenderer, scene: T.Scene, eye: T.PerspectiveCamera, level: number, quick: typeof LAMPS.quick) {
    const c = this.cam, up = 2 * level; GLASS.level.value = level; eye.updateMatrixWorld();
    c.position.setFromMatrixPosition(eye.matrixWorld); c.position.y = up - c.position.y; this.at.set(0, 0, -1).transformDirection(eye.matrixWorld).add(this.v.setFromMatrixPosition(eye.matrixWorld)); this.at.y = up - this.at.y;
    c.up.set(0, 1, 0).transformDirection(eye.matrixWorld); c.up.y *= -1; c.lookAt(this.at); c.near = eye.near; c.far = eye.far; c.updateMatrixWorld(); c.projectionMatrix.copy(eye.projectionMatrix);
    GLASS.mirrorAt.value.set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1).multiply(c.projectionMatrix).multiply(c.matrixWorldInverse);
    // El plano cercano se inclina para no pintar nada de lo que hay bajo el agua o el suelo.
    this.plane.setFromNormalAndCoplanarPoint(this.v.set(0, 1, 0), this.at.set(0, level + 0.07, 0)).applyMatrix4(c.matrixWorldInverse); const p = c.projectionMatrix.elements, k = this.clip.set(this.plane.normal.x, this.plane.normal.y, this.plane.normal.z, this.plane.constant);
    this.q.set((Math.sign(k.x) + p[8]) / p[0], (Math.sign(k.y) + p[9]) / p[5], -1, (1 + p[10]) / p[14]); k.multiplyScalar(2 / k.dot(this.q)); p[2] = k.x; p[6] = k.y; p[10] = k.z + 1; p[14] = k.w;
    const was = r.getRenderTarget(), auto = r.shadowMap.autoUpdate, power = GLASS.power.value, back = scene.background; r.shadowMap.autoUpdate = false; GLASS.power.value = 0; GLASS.mirror.value = null; scene.background = null; r.setRenderTarget(this.rt); r.setClearColor((scene.fog as T.Fog).color, 1); r.clear(); quick.value = 1; r.render(scene, c); quick.value = 0; r.setRenderTarget(was); r.shadowMap.autoUpdate = auto; GLASS.power.value = power; GLASS.mirror.value = this.rt.texture; scene.background = back;
  }
}

/** Entorno que ven los metales: cielo, horizonte, suelo y unas pocas luces. Se pinta una vez por zona. */
export type Around = { top: number; mid: number; low: number; lamps: [number, number, number, number][] };
const around = new Map<string, T.Texture>();
export function surroundings(r: T.WebGLRenderer, key: string, a: Around) {
  const hit = around.get(key); if (hit) return hit; const s = new T.Scene(), g = new T.SphereGeometry(30, 24, 16), p = g.getAttribute('position'), col = new Float32Array(p.count * 3), top = new T.Color(a.top), mid = new T.Color(a.mid), low = new T.Color(a.low), c = new T.Color();
  for (let i = 0; i < p.count; i++) { const y = p.getY(i) / 30; c.copy(mid).lerp(y > 0 ? top : low, Math.min(1, Math.abs(y) * (y > 0 ? 1.6 : 4))); c.toArray(col, i * 3); } g.setAttribute('color', new T.BufferAttribute(col, 3)); s.add(new T.Mesh(g, new T.MeshBasicMaterial({ vertexColors: true, side: T.BackSide })));
  for (const [x, y, size, hex] of a.lamps) { const m = new T.Mesh(new T.SphereGeometry(size, 10, 8), new T.MeshBasicMaterial({ color: new T.Color(hex).multiplyScalar(7) })); m.position.set(Math.sin(x) * 18, y, Math.cos(x) * 18); s.add(m); }
  const gen = new T.PMREMGenerator(r), t = gen.fromScene(s, 0.02).texture; gen.dispose(); s.traverse(o => { const m = o as T.Mesh; if (m.isMesh) { m.geometry.dispose(); (m.material as T.Material).dispose(); } }); around.set(key, t); return t;
}
const TORCH: Around['lamps'] = [[0.4, 5, 2.2, 0xffa050], [2.6, 5, 2.2, 0xffa050], [4.6, 5, 2, 0xffa050], [5.6, 9, 1.5, 0xcfe0ff]];
export const AROUND: Record<string, Around> = {
  village: { top: 0x7fb8ea, mid: 0xffe9c4, low: 0x7a9a58, lamps: [[3.9, 13, 3, 0xfff0c8]] }, crypt: { top: 0x1c2748, mid: 0x5a6a98, low: 0x232840, lamps: TORCH }, mines: { top: 0x123038, mid: 0x3f8088, low: 0x16323a, lamps: TORCH }, palace: { top: 0x3a2f58, mid: 0x9a88b8, low: 0x3a2f4a, lamps: [...TORCH, [3.4, 11, 2.4, 0xffd890]] },
  forest: { top: 0x9fd8a8, mid: 0x4f8a60, low: 0x2a4428, lamps: [[5.3, 12, 2.4, 0xfff0b0]] }, ruins: { top: 0x9ac8f0, mid: 0xffe6b0, low: 0xc8a468, lamps: [[0.7, 14, 3, 0xfff2cc]] },
};
