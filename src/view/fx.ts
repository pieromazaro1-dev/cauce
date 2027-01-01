import * as T from 'three';
export const glowTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d')!, g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, '#fff'); g.addColorStop(0.3, '#ffffff88'); g.addColorStop(1, '#ffffff00'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); return new T.CanvasTexture(c); })();
/** Un halo no es una lámina: se compara con lo que tiene detrás como si estuviera más cerca, y así el suelo no lo corta en línea recta. */
const soft = (s: { vertexShader: string; fragmentShader: string }) => { s.vertexShader = s.vertexShader.replace('#include <fog_vertex>', '#include <fog_vertex>\n{ vec4 q = projectionMatrix * (mvPosition + vec4(0., 0., 1.8, 0.)); gl_Position.z = q.z / q.w * gl_Position.w; }'); s.fragmentShader = s.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\ndiffuseColor.a *= sampledDiffuseColor.a;'); };
export function glow(color: number, size: number, opacity = 0.7) { const m = new T.SpriteMaterial({ map: glowTex, color, blending: T.AdditiveBlending, depthWrite: false, transparent: true, opacity, fog: false }); m.onBeforeCompile = soft; const s = new T.Sprite(m); s.scale.setScalar(size); return s; }
/** Columna de luz para marcar botín, salidas y secretos. */
const beamTex = (() => { const c = document.createElement('canvas'); c.width = 32; c.height = 64; const x = c.getContext('2d')!; for (let i = 0; i < 32; i++) for (let j = 0; j < 64; j++) { x.fillStyle = `rgba(255,255,255,${Math.sin(i / 31 * Math.PI) ** 2 * (j / 63) ** 1.6 * Math.min(1, (63 - j) / (6 + 16 * Math.sin(i / 31 * Math.PI)))})`; x.fillRect(i, j, 1, 1); } return new T.CanvasTexture(c); })();
export function beam(color: number, w: number, h: number, opacity = 0.7) { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: beamTex, color, blending: T.AdditiveBlending, transparent: true, depthWrite: false, opacity, side: T.DoubleSide, forceSinglePass: true, fog: false })); m.position.y = h / 2; m.userData.own = true; return m; }

/** Sombra del héroe: llena hasta más allá de los pies y con el borde suave. */
export const footprint = () => { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d')!, g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, '#fff'); g.addColorStop(0.5, '#ffffffe6'); g.addColorStop(0.78, '#ffffff66'); g.addColorStop(1, '#ffffff00'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); const m = new T.Mesh(new T.PlaneGeometry(2.5, 2.3).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ map: new T.CanvasTexture(c), color: 0x05040c, transparent: true, depthWrite: false, fog: false })); m.renderOrder = 1; return m; };
/** Sombras de contacto: manchas suaves al pie de lo que está quieto, todas en una malla. */
export function anchors(at: [x: number, z: number, r: number][], y = 0.03, dark = 0.6) {
  const p: number[] = [], u: number[] = []; for (const [x, z, r] of at) for (const [a, b] of [[-1, -1], [-1, 1], [1, 1], [-1, -1], [1, 1], [1, -1]]) { p.push(x + a * r, y, z + b * r); u.push(a / 2 + 0.5, b / 2 + 0.5); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(u, 2));
  const m = new T.Mesh(g, new T.MeshBasicMaterial({ map: glowTex, color: 0x05040c, transparent: true, opacity: dark, depthWrite: false })); m.userData.own = true; return m;
}

const N = 320;
export interface Puff { life?: number; grav?: number; up?: number; /** Tamaño de cada mota; 1 es el de siempre. */ size?: number; /** Hacia dónde salta y cuánto se abre, en radianes. */ dir?: number; fan?: number; /** Cuánto crece hasta apagarse: el polvo se abre, la chispa no. */ swell?: number }
const HUE = new T.Color(), NONE: Puff = {};
/** Reserva fija de motas: se reciclan siempre las mismas y nunca hay más de `cap` a la vez. */
export class Particles {
  readonly points: T.Points; /** Tope en pantalla; baja con la calidad. */ cap = N; /** Con la capa apagada, todas del mismo tamaño y sin rumbo. */ rich = true;
  private pos = new Float32Array(N * 3).fill(-99); private col = new Float32Array(N * 3); private big = new Float32Array(N).fill(1); private v = new Float32Array(N * 3); private life = new Float32Array(N); private max = new Float32Array(N); private base = new Float32Array(N * 3); private grav = new Float32Array(N); private size = new Float32Array(N); private swell = new Float32Array(N);
  private k = 0; private at: T.BufferAttribute[];
  constructor() {
    const g = new T.BufferGeometry(); this.at = [new T.BufferAttribute(this.pos, 3), new T.BufferAttribute(this.col, 3), new T.BufferAttribute(this.big, 1)]; g.setAttribute('position', this.at[0]); g.setAttribute('color', this.at[1]); g.setAttribute('big', this.at[2]);
    const m = new T.PointsMaterial({ size: 0.42, map: glowTex, vertexColors: true, blending: T.AdditiveBlending, transparent: true, depthWrite: false, fog: false }); m.onBeforeCompile = s => { s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float big;').replace('gl_PointSize = size;', 'gl_PointSize = size * big;'); }; this.points = new T.Points(g, m); this.points.frustumCulled = false;
  }
  /** Cuántas hay vivas ahora. */
  get alive() { let n = 0; for (let p = 0; p < N; p++) if (this.life[p] > 0) n++; return n; }
  burst(x: number, y: number, z: number, color: number, n: number, speed: number, o: Puff = NONE) {
    HUE.set(color); if (this.cap < N) n = Math.max(1, Math.round(n * this.cap / N)); const fan = this.rich && o.dir !== undefined ? o.fan ?? 0.9 : 0;
    for (let i = 0; i < n; i++) {
      const p = this.k = (this.k + 1) % this.cap, a = fan ? o.dir! + (Math.random() - 0.5) * fan : Math.random() * 6.283, s = speed * (0.4 + Math.random() * 0.6) * (fan ? 1.5 : 1), j = p * 3;
      this.pos[j] = x; this.pos[j + 1] = y; this.pos[j + 2] = z; this.v[j] = fan ? Math.sin(a) * s : Math.cos(a) * s; this.v[j + 1] = (o.up ?? 2.5) * Math.random() + 0.3; this.v[j + 2] = fan ? Math.cos(a) * s : Math.sin(a) * s; this.base[j] = HUE.r; this.base[j + 1] = HUE.g; this.base[j + 2] = HUE.b;
      this.life[p] = this.max[p] = (o.life ?? 0.5) * (0.6 + Math.random() * 0.6); this.grav[p] = o.grav ?? 7; this.size[p] = this.rich ? o.size ?? 1 : 1; this.swell[p] = this.rich ? o.swell ?? 0 : 0;
    }
  }
  update(dt: number) {
    for (let p = 0; p < N; p++) {
      if (this.life[p] <= 0) continue; this.life[p] -= dt; const i = p * 3, k = Math.max(0, this.life[p] / this.max[p]);
      this.v[i + 1] -= this.grav[p] * dt; for (let c = 0; c < 3; c++) { this.pos[i + c] += this.v[i + c] * dt; this.col[i + c] = this.base[i + c] * k; } this.big[p] = this.size[p] * (1 + this.swell[p] * (1 - k));
      if (this.pos[i + 1] < 0.05 && this.grav[p] > 0) this.pos[i + 1] = 0.05; if (k === 0) this.pos[i + 1] = -99;
    }
    for (const a of this.at) a.needsUpdate = true;
  }
}

/** Avisos con rayas: los ataques enemigos llevan franjas amarillas y negras; lo tuyo sigue liso y azul. */
const STRIPES = { value: 0 }; export const stripes = (on: boolean) => { STRIPES.value = on ? 1 : 0; };
const zoneMat = new T.ShaderMaterial({
  transparent: true, depthWrite: false, uniforms: { p: { value: 0 }, inn: { value: 0 }, w: { value: 0.14 }, line: { value: 0 }, half_: { value: 9 }, ang: { value: 0 }, ar: { value: 1 }, foe: { value: 1 }, stripes: STRIPES, col: { value: new T.Color(0xff3b2f) } },
  vertexShader: 'varying vec2 u,g2; void main(){u=uv*2.-1.;g2=(modelMatrix*vec4(position,1.)).xz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader: `varying vec2 u,g2; uniform float stripes,foe,p,line,ar,inn,w,half_,ang; uniform vec3 col;
  void main(){ float d,e,f; if(line>.5){ d=max(abs(u.x),1.-(1.-abs(u.y))*ar); f=step((u.y+1.)*.5,p);} else { d=length(u); f=step(d,inn+(1.-inn)*p);} if(d>1.||d<inn) discard; float g=99.; if(half_<4.){ float a=atan(u.x,-u.y)-ang; a=abs(atan(sin(a),cos(a))); if(a>half_) discard; g=(half_-a)*d; }
  e=smoothstep(1.-w,1.-w*.5,d); if(inn>0.) e=max(e,1.-smoothstep(inn+w*.3,inn+w*.7,d)); e=max(e,1.-smoothstep(.03,.07,g)); gl_FragColor=vec4(mix(col,vec3(1.,.93,.75),e*(.35+.65*p)), e*.95+(1.-e)*(.2+f*.34));
  if(stripes*foe>.5){ float k=smoothstep(.44,.5,abs(fract((g2.x+g2.y)*.8)-.5)*2.); gl_FragColor=mix(vec4(mix(vec3(.02),vec3(1.,.8,.05),k),.6+f*.3),vec4(1.,1.,1.,1.),e); }
  #include <colorspace_fragment>
  }`,
});
export class ZoneMark {
  /** Si por aquí pasa un disco, sus datos para lanzarlo al cumplirse. */
  disc?: { x: number; z: number; ang: number; len: number; from: number };
  mesh: T.Mesh<T.PlaneGeometry, T.ShaderMaterial>;
  constructor(shape: 'circle' | 'line' | 'ring' | 'flood' | 'arc', r: number, len: number, ang: number, x: number, z: number, friendly = false, inr = 0, raise = false, half = 9) {
    const m = zoneMat.clone(); m.uniforms.stripes = STRIPES; m.uniforms.inn.value = inr / r; if (shape !== 'line') m.uniforms.w.value = Math.min(0.14, 0.3 / r); if (shape === 'arc') { m.uniforms.half_.value = half; m.uniforms.ang.value = ang; } if (raise) m.uniforms.col.value = new T.Color(0x9a5cff); if (friendly) { m.uniforms.col.value = new T.Color(0x5aa8ff); m.uniforms.foe.value = 0; } this.mesh = new T.Mesh(PLANE, m); this.mesh.rotation.x = -Math.PI / 2;
    if (shape === 'line') { m.uniforms.line.value = 1; m.uniforms.ar.value = len / 2 / r; this.mesh.scale.set(r * 2, len, 1); this.mesh.rotation.set(-Math.PI / 2, 0, ang + Math.PI); this.mesh.position.set(x + Math.sin(ang) * len / 2, 0.155, z + Math.cos(ang) * len / 2); }
    else { this.mesh.scale.set(r * 2, r * 2, 1); this.mesh.position.set(x, 0.155, z); }
    this.mesh.renderOrder = 2;
  }
  set(p: number) { this.mesh.material.uniforms.p.value = p; }
  dispose() { this.mesh.removeFromParent(); this.mesh.material.dispose(); }
}
const PLANE = new T.PlaneGeometry(1, 1);

/** Estela del arma y ondas: arcos planos que se desvanecen. */
interface Arc { m: T.Mesh<T.RingGeometry, T.MeshBasicMaterial>; t: number; d: number; grow: number; key: string }
/** Arcos y anillos de golpe. Los apagados se guardan por forma y se vuelven a usar. */
export class Arcs {
  readonly group = new T.Group(); private list: Arc[] = []; private spare = new Map<string, Arc[]>(); /** Mallas creadas desde que se abrió el juego. */ made = 0;
  add(x: number, z: number, face: number, r: number, arc: number, color: number, d = 0.2, grow = 0.15, y = 1) {
    const inner = arc > 6 ? 0.86 : 0.74, key = `${inner}|${arc.toFixed(2)}`; let a = this.spare.get(key)?.pop();
    if (!a) { this.made++; a = { m: new T.Mesh(new T.RingGeometry(inner, 1, 26, 1, -arc / 2, arc), new T.MeshBasicMaterial({ transparent: true, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide, forceSinglePass: true, fog: false })), t: 0, d, grow, key }; this.group.add(a.m); }
    a.t = 0; a.d = d; a.grow = grow; a.m.userData.r = r; a.m.material.color.set(color); a.m.material.opacity = 0.5; a.m.scale.setScalar(r); a.m.visible = true; a.m.rotation.set(-Math.PI / 2, 0, face - Math.PI / 2); a.m.position.set(x, y, z); this.list.push(a);
  }
  update(dt: number) { let n = 0; for (const a of this.list) { a.t += dt; const k = a.t / a.d; if (k >= 1) { a.m.visible = false; const s = this.spare.get(a.key); if (s) s.push(a); else this.spare.set(a.key, [a]); continue; } a.m.material.opacity = 0.5 * (1 - k); a.m.scale.setScalar(a.m.userData.r * (1 + k * a.grow)); this.list[n++] = a; } this.list.length = n; }
}
