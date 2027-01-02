import * as T from 'three';
import { HALO, TORCH, WISP, type Room } from '../core/room';
import { glowTex } from './fx';

/** Lo que va por encima de la negrura: brasas, ojos, avisos y hechizos. */
export const ABOVE = 60;
const N = 96, FAR = 40, EMBER = new T.Color(0xff8a30), EYES = new T.Color(0xff5a3a);
/**
 * Oscuridad de verdad: una lámina negra delante de toda la sala con cuatro agujeros, el halo del héroe y las tres
 * antorchas. Va dentro de la escena, así que da igual qué luces, capas o calidad haya: lo que no toca un agujero es negro.
 */
export class Dark {
  readonly group = new T.Group();
  /** x, z, radio y cuánto abre (0 a 1). El primero es el héroe. */
  private holes = [0, 1, 2, 3, 4].map(() => new T.Vector4()); private on = false; private halo = FAR; private lit = [0, 0, 0]; private room?: Room;
  private sheet: T.Mesh<T.PlaneGeometry, T.ShaderMaterial>; private dots: T.Points; private pos = new Float32Array(N * 3); private col = new Float32Array(N * 3); private big = new Float32Array(N);
  /** Lo mínimo que mide un ojo o una brasa en pantalla, en píxeles: lejos y en un móvil se siguen viendo. */
  readonly least = { value: 7 };
  constructor() {
    const m = new T.ShaderMaterial({
      transparent: true, depthTest: false, depthWrite: false, uniforms: { holes: { value: this.holes }, eye: { value: new T.Vector3() }, back: { value: new T.Matrix4() } },
      vertexShader: 'varying vec3 ray; uniform vec3 eye; uniform mat4 back; void main() { vec4 p = back * vec4(position.xy, 1., 1.); ray = p.xyz / p.w - eye; gl_Position = vec4(position.xy, 0., 1.); }',
      // Se mira a cuatro alturas, del suelo al pecho: a quien está dentro de un círculo no se le corta la cabeza.
      fragmentShader: `varying vec3 ray; uniform vec3 eye; uniform vec4 holes[5];
        float open(vec2 p) { float l = 0.; for (int k = 0; k < 5; k++) { float d = length(p - holes[k].xy), r = holes[k].z; l = max(l, holes[k].w * (1. - smoothstep(r * .55, r, d))); } return l; }
        void main() { float l = 0.; if (ray.y < -1e-4) { for (int k = 0; k < 4; k++) l = max(l, open((eye + ray * (eye.y - .05 - float(k) * .5) / -ray.y).xz)); } gl_FragColor = vec4(0., 0., 0., 1. - l); }`,
    });
    this.sheet = new T.Mesh(new T.PlaneGeometry(2, 2), m); this.sheet.frustumCulled = false; this.sheet.renderOrder = ABOVE - 1;
    this.sheet.onBeforeRender = (_r, _s, cam) => { m.uniforms.eye.value.setFromMatrixPosition(cam.matrixWorld); m.uniforms.back.value.multiplyMatrices(cam.matrixWorld, cam.projectionMatrixInverse); m.uniformsNeedUpdate = true; };
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(this.pos, 3)); g.setAttribute('color', new T.BufferAttribute(this.col, 3)); g.setAttribute('big', new T.BufferAttribute(this.big, 1));
    const p = new T.PointsMaterial({ size: 1, map: glowTex, vertexColors: true, blending: T.AdditiveBlending, transparent: true, depthTest: false, depthWrite: false, fog: false }); p.onBeforeCompile = s => { s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float big;').replace('gl_PointSize = size;', 'gl_PointSize = size;').replace('#include <logdepthbuf_vertex>', 'gl_PointSize = max(gl_PointSize * big, least);').replace('void main() {', 'uniform float least;\nvoid main() {'); s.uniforms.least = this.least; };
    this.dots = new T.Points(g, p); this.dots.frustumCulled = false; this.dots.renderOrder = ABOVE; this.group.add(this.sheet, this.dots); this.group.visible = false;
  }
  /** ¿Hay negrura en pantalla? Mientras la ola de luz se abre, todavía sí. */
  get active() { return this.group.visible; }
  sync(room: Room, dt: number, time: number, tall: (id: number) => number) {
    const h = room.hero, dark = room.dark; if (this.room !== room) { this.room = room; this.halo = dark ? 5 : FAR; this.lit = room.lamps.map(l => l.lit ? 1 : 0); this.on = dark; }
    // Al entrar, el círculo se cierra hasta los pies en 0,6 s; al volver la luz, se abre en una ola que recorre la sala.
    if (dark && !this.on) this.halo = Math.min(this.halo, 9); this.on = dark;
    this.halo = dark ? Math.max(HALO, this.halo - (this.halo > 5 ? 9 : 5 - HALO) / 0.6 * dt) : Math.min(FAR, this.halo + (6 + this.halo * 1.6) * dt);
    this.group.visible = dark || this.halo < FAR; if (!this.group.visible) return;
    this.holes[0].set(h.x, h.z, this.halo, 1);
    for (let k = 0; k < 3; k++) { const l = room.lamps[k], up = l?.lit && !room.snuffed ? 1 : 0; this.lit[k] = (this.lit[k] ?? 0) + (up - (this.lit[k] ?? 0)) * Math.min(1, dt * 7); this.holes[k + 1].set(l?.x ?? 0, l?.z ?? 0, TORCH * (0.4 + 0.6 * this.lit[k]) + Math.sin(time * 7 + k * 2) * 0.06, this.lit[k]); }
    const w = room.allies.find(a => a.kind === 'wisp'); this.holes[4].set(w?.x ?? 0, w?.z ?? 0, WISP, w && !room.snuffed ? Math.min(1, w.t * 2, (6 - w.t) * 4) : 0);
    let n = 0; const dot = (x: number, y: number, z: number, c: T.Color, k: number, size: number) => { if (n >= N || k <= 0) return; this.pos.set([x, y, z], n * 3); this.col.set([c.r * k, c.g * k, c.b * k], n * 3); this.big[n++] = size; };
    if (dark) {
      for (const [k, l] of room.lamps.entries()) if (!l.lit) { const hot = Math.min(1, l.t * 2); dot(l.x, 1.6, l.z, EMBER, 0.75 + 0.25 * Math.sin(time * 3.1 + k * 2) + hot, 0.62 + hot * 0.7); }
      for (const e of room.enemies) if (!e.asleep && e.state !== 'dead' && e.state !== 'spawn' && !room.seen(e.x, e.z)) { const y = tall(e.id) * 0.8, s = Math.sin(e.face), c = Math.cos(e.face), big = 0.4 + y * 0.04; for (const q of [-1, 1]) dot(e.x + s * 0.3 + c * q * 0.19, y, e.z + c * 0.3 - s * q * 0.19, EYES, 1, big); }
    }
    this.dots.geometry.setDrawRange(0, n); for (const a of ['position', 'color', 'big']) this.dots.geometry.attributes[a].needsUpdate = true;
  }
}
