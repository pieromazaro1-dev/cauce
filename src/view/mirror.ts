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
