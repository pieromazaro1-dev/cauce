import * as T from 'three';

const QUAD_V = 'varying vec2 u; void main() { u = uv; gl_Position = vec4(position.xy, 0., 1.); }';
/** Solo pasa lo que de verdad brilla: una pared clara al sol se queda como está. */
const BRIGHT = `varying vec2 u; uniform sampler2D t; uniform vec2 px; uniform float knee;
vec3 tap(vec2 o) { vec3 c = min(texture2D(t, u + o * px).rgb, vec3(6.)); float l = max(c.r, max(c.g, c.b)); return c * smoothstep(knee, knee + .7, l); }
void main() { gl_FragColor = vec4((tap(vec2(-1., -1.)) + tap(vec2(1., -1.)) + tap(vec2(-1., 1.)) + tap(vec2(1., 1.))) * .25, 1.); }`;
const SMALLER = `varying vec2 u; uniform sampler2D t; uniform vec2 px;
void main() { gl_FragColor = vec4(texture2D(t, u).rgb * .4 + (texture2D(t, u + px * vec2(-1.3, -1.3)).rgb + texture2D(t, u + px * vec2(1.3, -1.3)).rgb + texture2D(t, u + px * vec2(-1.3, 1.3)).rgb + texture2D(t, u + px).rgb) * .15, 1.); }`;
const LARGER = `varying vec2 u; uniform sampler2D t, base; uniform vec2 px; uniform float mixing;
void main() { vec3 c = (texture2D(t, u + px * vec2(-1., 0.)).rgb + texture2D(t, u + px * vec2(1., 0.)).rgb + texture2D(t, u + px * vec2(0., -1.)).rgb + texture2D(t, u + px * vec2(0., 1.)).rgb) * .25; gl_FragColor = vec4(c * mixing + texture2D(base, u).rgb, 1.); }`;
/** Cuánta luz ve el ojo: 24 muestras de la escena, en un solo punto que cambia despacio. */
const EYE = `varying vec2 u; uniform sampler2D t, was; uniform float speed, want;
void main() { float s = 0.; for (int i = 0; i < 6; i++) for (int j = 0; j < 4; j++) { vec3 c = texture2D(t, vec2((float(i) + .5) / 6., (float(j) + .5) / 4.)).rgb; s += log(clamp(dot(c, vec3(.2126, .7152, .0722)), .02, 1.2)); } float goal = clamp(pow(want / exp(s / 24.), .3), .84, 1.1); gl_FragColor = vec4(mix(texture2D(was, vec2(.5)).r, goal, speed)); }`;
/** Imagen final: suma el brillo, dobla los blancos sin quemarlos y pasa a la pantalla. */
const FINAL = `varying vec2 u; uniform sampler2D t, bloom; uniform float power; uniform vec3 low, high, tune; uniform vec2 px; uniform float focus; uniform vec4 mover[4]; uniform vec2 rush[4], pan; uniform float moving, ratio, cine; uniform sampler2D eye;
void main() { vec3 c = texture2D(t, u).rgb;
  // Estela: solo donde algo va muy deprisa. Con el giro de cámara, solo los bordes; el centro no se toca.
  if (moving > .5) { vec2 way = pan * smoothstep(.12, .42, length(u - .5)); for (int i = 0; i < 4; i++) if (mover[i].w > 0.) { vec2 d = (u - mover[i].xy) * vec2(ratio, 1.); way += rush[i] * mover[i].w * (1. - smoothstep(mover[i].z * .35, mover[i].z, length(d))); } if (dot(way, way) > 1e-6) { for (int k = 1; k < 6; k++) c += texture2D(t, u + way * (float(k) / 5.)).rgb; c /= 6.; } }
  // Profundidad leve: solo el fondo de la sala y el borde de abajo pierden filo. El centro, donde se pelea, queda intacto.
  float far = focus * max(smoothstep(.74, 1., u.y), smoothstep(.13, .0, u.y) * .8); if (far > .02) { vec2 o = px * (.6 + 1.9 * far); c = mix(c, (texture2D(t, u + o).rgb + texture2D(t, u - o).rgb + texture2D(t, u + vec2(o.x, -o.y)).rgb + texture2D(t, u + vec2(-o.x, o.y)).rgb) * .25, min(1., far * 1.4)); }
  c += texture2D(bloom, u).rgb * power;
  // Color de la zona: sombras y luces con su tono. Lo que ya es muy vivo (avisos, héroe, enemigos) pierde menos color.
  float l = dot(c, vec3(.2126, .7152, .0722)), top = max(c.r, max(c.g, c.b)), vivid = (top - min(c.r, min(c.g, c.b))) / max(top, .001); c = max(mix(vec3(l), c, tune.x < 1. ? mix(tune.x, 1., max(smoothstep(.55, .85, vivid), smoothstep(.03, .12, c.r - max(c.g, c.b)))) : tune.x), 0.); c *= mix(low, high, smoothstep(.0, .42, l)) * tune.y;
  vec2 e = (u - .5) * vec2(1., .9); c *= 1. - tune.z * smoothstep(.18, .55, dot(e, e) * 1.4);
  if (cine > .5) { // Curva de cine: el ojo se adapta poco a poco, los medios ganan contraste y los blancos se doblan pronto y sin virar.
    c *= clamp(texture2D(eye, vec2(.5)).r, .8, 1.3); float m = max(dot(c, vec3(.2126, .7152, .0722)), 1e-4), k = pow(m / .2, 1.1) * .2; c *= min(k / m, 1.25); vec3 over = max(c - .62, 0.); c = min(c, .62) + .38 * (1. - exp(-over * 2.1)); c = mix(c, vec3(max(c.r, max(c.g, c.b))), .12 * smoothstep(.8, 1., m)); }
  else { vec3 over = max(c - .75, 0.); c = min(c, .75) + .25 * (1. - exp(-over * 3.2)); }
  c = mix(c * 12.92, 1.055 * pow(max(c, 1e-5), vec3(1. / 2.4)) - .055, step(.0031308, c));
  c += (fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - .5) / 255.; gl_FragColor = vec4(c, 1.); }`;

/** Corrección de color: tono de sombras y de luces, y `tune` = saturación, exposición y viñeta. */
export interface Grade { low: [number, number, number]; high: [number, number, number]; tune: [number, number, number] }
export const GRADES: Record<'village' | 'crypt' | 'mines' | 'palace' | 'forest' | 'ruins', Grade> = {
  village: { low: [1.02, 0.95, 0.98], high: [1.1, 1, 0.84], tune: [1.08, 1.03, 0.2] }, crypt: { low: [0.74, 0.92, 1.34], high: [0.9, 1, 1.14], tune: [0.86, 1.06, 0.42] }, mines: { low: [0.76, 1.06, 1.12], high: [1.03, 1.03, 0.94], tune: [1, 1.1, 0.4] },
  forest: { low: [0.84, 1.05, 1], high: [1.02, 1.07, 0.86], tune: [1.02, 1.1, 0.36] }, ruins: { low: [1.06, 0.95, 0.9], high: [1.1, 0.99, 0.78], tune: [1.06, 1, 0.24] }, palace: { low: [0.94, 0.95, 1.1], high: [1.03, 1, 0.95], tune: [0.42, 1.08, 0.42] },
};
/** Lo mismo con cada zona más suya: cripta azul, minas verde agua, bosque verde, ruinas de arena y palacio malva. Solo con la capa de color. */
export const DEEP: Record<keyof typeof GRADES, Grade> = {
  village: { low: [1.03, 0.94, 1], high: [1.13, 1.01, 0.82], tune: [1.14, 1.03, 0.2] }, crypt: { low: [0.72, 0.9, 1.43], high: [0.84, 0.98, 1.22], tune: [0.9, 1.08, 0.42] }, mines: { low: [0.72, 1.12, 1.16], high: [0.94, 1.1, 1], tune: [1.06, 1.1, 0.4] },
  forest: { low: [0.8, 1.13, 0.92], high: [1, 1.13, 0.8], tune: [1.1, 1.09, 0.36] }, ruins: { low: [1.14, 0.94, 0.82], high: [1.17, 0.99, 0.72], tune: [1.1, 1, 0.24] }, palace: { low: [0.98, 0.88, 1.24], high: [1.08, 0.97, 1.03], tune: [0.6, 1.08, 0.42] },
};
/**
 * La lente del juego: la escena se pinta con luz sin recortar, lo que brilla se reparte alrededor en
 * unas pocas pasadas diminutas y el resultado se corrige una sola vez al llegar a la pantalla.
 */
/** Paletas listas para sitios que el juego aún no tiene, y la del río, que tiñe la aldea al acercarse a la orilla. */
export const PALETTES: Record<'river' | 'volcano' | 'snow', Grade> = {
  river: { low: [0.88, 1.02, 1.12], high: [1.02, 1.03, 0.96], tune: [1.12, 1.04, 0.2] }, volcano: { low: [1.16, 0.88, 0.86], high: [1.14, 0.96, 0.8], tune: [1.04, 1.04, 0.4] }, snow: { low: [0.84, 0.98, 1.2], high: [0.98, 1.02, 1.08], tune: [0.92, 0.98, 0.22] },
};
/** Ante un jefe, sombras más cálidas y más cerradas en los bordes: la mirada va al centro. */
export const bossTone = (g: Grade): Grade => ({ low: [g.low[0] * 1.08, g.low[1] * 0.97, g.low[2] * 0.97], high: g.high, tune: [g.tune[0], g.tune[1] * 1.02, Math.min(0.5, g.tune[2] + 0.06)] });
export class Lens {
  private rt?: T.WebGLRenderTarget; private small: T.WebGLRenderTarget[] = []; private up: T.WebGLRenderTarget[] = []; private quad = new T.Mesh(new T.PlaneGeometry(2, 2)); private cam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1); private scene = new T.Scene();
  /** Hasta cuatro cosas rápidas: sitio en pantalla, radio y fuerza; y hacia dónde dejan estela. */
  readonly movers = [0, 1, 2, 3].map(() => new T.Vector4()); readonly rushes = [0, 1, 2, 3].map(() => new T.Vector2()); readonly pan = new T.Vector2(); moving = false; cine = true; selective = true; bloom = true; private eyes: T.WebGLRenderTarget[] = []; private look = 0; private fresh = 2; private last = 0;
  private pass = (f: string, u: Record<string, T.IUniform>) => new T.ShaderMaterial({ vertexShader: QUAD_V, fragmentShader: f, uniforms: u, depthTest: false, depthWrite: false, toneMapped: false });
  private bright = this.pass(BRIGHT, { t: { value: null }, px: { value: new T.Vector2() }, knee: { value: 1.05 } }); private smaller = this.pass(SMALLER, { t: { value: null }, px: { value: new T.Vector2() } }); private larger = this.pass(LARGER, { t: { value: null }, base: { value: null }, px: { value: new T.Vector2() }, mixing: { value: 0.9 } });
  private gaze = this.pass(EYE, { t: { value: null }, was: { value: null }, speed: { value: 1 }, want: { value: 0.13 } });
  readonly final = this.pass(FINAL, { t: { value: null }, bloom: { value: null }, power: { value: 0.55 }, low: { value: new T.Vector3(1, 1, 1) }, high: { value: new T.Vector3(1, 1, 1) }, tune: { value: new T.Vector3(1, 1, 0) }, px: { value: new T.Vector2() }, focus: { value: 0 }, mover: { value: this.movers }, rush: { value: this.rushes }, pan: { value: this.pan }, moving: { value: 0 }, ratio: { value: 1 }, cine: { value: 0 }, eye: { value: null } });
  private graded = false;
  grade(g?: Grade) { this.graded = !!g; const u = this.final.uniforms; u.low.value.set(...(g?.low ?? [1, 1, 1])); u.high.value.set(...(g?.high ?? [1, 1, 1])); u.tune.value.set(...(g?.tune ?? [1, 1, 0])); }
  /** Se apaga si el móvil no llega. */
  glow = true; /** Cuánto se desenfoca el fondo, de 0 a 1. */ focus = 1; calls = 0; tris = 0;
  constructor() { this.quad.frustumCulled = false; this.scene.add(this.quad); }
  resize(w: number, h: number, r: T.WebGLRenderer) {
    for (const t of [this.rt, ...this.small, ...this.up]) t?.dispose(); if (!this.eyes.length) this.eyes = [0, 1].map(() => new T.WebGLRenderTarget(1, 1, { ...(r.extensions.has('EXT_color_buffer_float') || r.extensions.has('EXT_color_buffer_half_float') ? { type: T.HalfFloatType } : {}), depthBuffer: false, minFilter: T.NearestFilter, magFilter: T.NearestFilter }));
    // Formato compacto sin transparencia: la mitad de memoria que el normal, que en un móvil es lo que manda.
    const hdr = r.extensions.has('EXT_color_buffer_float'), kind = hdr ? { format: T.RGBFormat, type: T.UnsignedInt101111Type } : r.extensions.has('EXT_color_buffer_half_float') ? { type: T.HalfFloatType } : {}, make = (k: number) => new T.WebGLRenderTarget(Math.max(2, Math.round(w / k)), Math.max(2, Math.round(h / k)), { ...kind, depthBuffer: false });
    this.rt = new T.WebGLRenderTarget(Math.round(w), Math.round(h), { ...kind, samples: 4, resolveDepthBuffer: false }); this.small = [4, 10, 25].map(make); this.up = [4, 10].map(make);
  }
  private draw(r: T.WebGLRenderer, m: T.ShaderMaterial, to: T.WebGLRenderTarget | null) { this.quad.material = m; r.setRenderTarget(to); r.render(this.scene, this.cam); }
  /** Pide todos los programas gráficos a la vez, para que el móvil los prepare en paralelo y no de uno en uno. */
  prepare(r: T.WebGLRenderer, what: T.Object3D, cam: T.Camera, into?: T.Scene) { r.setRenderTarget(this.rt!); r.compile(what, cam, into); r.setRenderTarget(null); }
  /** Lo mismo, y avisa cuando están listos sin parar el juego. */
  async ready(r: T.WebGLRenderer, what: T.Object3D, cam: T.Camera, into?: T.Scene) { r.setRenderTarget(this.rt!); const done = r.compileAsync(what, cam, into); r.setRenderTarget(null); await done; }
  render(r: T.WebGLRenderer, scene: T.Scene, cam: T.Camera) {
    const rt = this.rt!; r.setRenderTarget(rt); r.render(scene, cam); this.calls = r.info.render.calls; this.tris = r.info.render.triangles; const auto = r.autoClear; r.autoClear = false; const f = this.final.uniforms;
    const now = performance.now(), dt = Math.min(0.1, (now - this.last) / 1000); this.last = now; f.cine.value = this.cine && this.graded ? 1 : 0; f.moving.value = this.moving ? 1 : 0; f.ratio.value = rt.width / rt.height;
    if (f.cine.value) { const g = this.gaze.uniforms, next = 1 - this.look; g.t.value = rt.texture; g.was.value = this.eyes[this.look].texture; g.speed.value = this.fresh > 0 ? 1 : 1 - Math.exp(-dt * 1.3); if (this.fresh) this.fresh--; this.draw(r, this.gaze, this.eyes[next]); this.look = next; f.eye.value = this.eyes[next].texture; }
    const shining = this.glow && this.bloom; this.bright.uniforms.knee.value = this.selective ? 1.12 : 1.05; if (shining) {
      const s = this.small, b = this.bright.uniforms, d = this.smaller.uniforms, l = this.larger.uniforms; b.t.value = rt.texture; b.px.value.set(1 / rt.width, 1 / rt.height); this.draw(r, this.bright, s[0]);
      for (let k = 1; k < s.length; k++) { d.t.value = s[k - 1].texture; d.px.value.set(1 / s[k - 1].width, 1 / s[k - 1].height); this.draw(r, this.smaller, s[k]); }
      let from = s[2]; for (let k = 1; k >= 0; k--) { l.t.value = from.texture; l.base.value = s[k].texture; l.px.value.set(0.8 / from.width, 0.8 / from.height); this.draw(r, this.larger, this.up[k]); from = this.up[k]; }
    }
    f.t.value = rt.texture; f.px.value.set(1 / rt.width, 1 / rt.height); f.focus.value = this.glow ? this.focus : 0; f.bloom.value = this.up[0].texture; f.power.value = shining ? this.selective ? 0.7 : 0.55 : 0; this.draw(r, this.final, null); r.autoClear = auto;
  }
}
