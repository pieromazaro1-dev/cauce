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
/** Imagen final: suma el brillo, dobla los blancos sin quemarlos y pasa a la pantalla. */
const FINAL = `varying vec2 u; uniform sampler2D t, bloom; uniform float power; uniform vec3 low, high, tune; uniform vec2 px; uniform float focus;
void main() { vec3 c = texture2D(t, u).rgb;
  // Profundidad leve: solo el fondo de la sala y el borde de abajo pierden filo. El centro, donde se pelea, queda intacto.
  float far = focus * max(smoothstep(.74, 1., u.y), smoothstep(.13, .0, u.y) * .8); if (far > .02) { vec2 o = px * (.6 + 1.9 * far); c = mix(c, (texture2D(t, u + o).rgb + texture2D(t, u - o).rgb + texture2D(t, u + vec2(o.x, -o.y)).rgb + texture2D(t, u + vec2(-o.x, o.y)).rgb) * .25, min(1., far * 1.4)); }
  c += texture2D(bloom, u).rgb * power;
  // Color de la zona: sombras y luces con su tono. Lo que ya es muy vivo (avisos, héroe, enemigos) pierde menos color.
  float l = dot(c, vec3(.2126, .7152, .0722)), top = max(c.r, max(c.g, c.b)), vivid = (top - min(c.r, min(c.g, c.b))) / max(top, .001); c = max(mix(vec3(l), c, tune.x < 1. ? mix(tune.x, 1., max(smoothstep(.55, .85, vivid), smoothstep(.03, .12, c.r - max(c.g, c.b)))) : tune.x), 0.); c *= mix(low, high, smoothstep(.0, .42, l)) * tune.y;
  vec2 e = (u - .5) * vec2(1., .9); c *= 1. - tune.z * smoothstep(.18, .55, dot(e, e) * 1.4);
  vec3 over = max(c - .75, 0.); c = min(c, .75) + .25 * (1. - exp(-over * 3.2));
  c = mix(c * 12.92, 1.055 * pow(max(c, 1e-5), vec3(1. / 2.4)) - .055, step(.0031308, c));
  c += (fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - .5) / 255.; gl_FragColor = vec4(c, 1.); }`;

/** Corrección de color: tono de sombras y de luces, y `tune` = saturación, exposición y viñeta. */
export interface Grade { low: [number, number, number]; high: [number, number, number]; tune: [number, number, number] }
export const GRADES: Record<'village' | 'crypt' | 'mines' | 'palace' | 'forest' | 'ruins', Grade> = {
  village: { low: [1.02, 0.95, 0.98], high: [1.1, 1, 0.84], tune: [1.08, 1.03, 0.2] }, crypt: { low: [0.74, 0.92, 1.34], high: [0.9, 1, 1.14], tune: [0.86, 1.06, 0.42] }, mines: { low: [0.76, 1.06, 1.12], high: [1.03, 1.03, 0.94], tune: [1, 1.1, 0.4] },
  forest: { low: [0.84, 1.05, 1], high: [1.02, 1.07, 0.86], tune: [1.02, 1.1, 0.36] }, ruins: { low: [1.06, 0.95, 0.9], high: [1.1, 0.99, 0.78], tune: [1.06, 1, 0.24] }, palace: { low: [0.94, 0.95, 1.1], high: [1.03, 1, 0.95], tune: [0.42, 1.08, 0.42] },
};
/**
 * La lente del juego: la escena se pinta con luz sin recortar, lo que brilla se reparte alrededor en
 * unas pocas pasadas diminutas y el resultado se corrige una sola vez al llegar a la pantalla.
 */
export class Lens {
  private rt?: T.WebGLRenderTarget; private small: T.WebGLRenderTarget[] = []; private up: T.WebGLRenderTarget[] = []; private quad = new T.Mesh(new T.PlaneGeometry(2, 2)); private cam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1); private scene = new T.Scene();
  private pass = (f: string, u: Record<string, T.IUniform>) => new T.ShaderMaterial({ vertexShader: QUAD_V, fragmentShader: f, uniforms: u, depthTest: false, depthWrite: false, toneMapped: false });
  private bright = this.pass(BRIGHT, { t: { value: null }, px: { value: new T.Vector2() }, knee: { value: 1.05 } }); private smaller = this.pass(SMALLER, { t: { value: null }, px: { value: new T.Vector2() } }); private larger = this.pass(LARGER, { t: { value: null }, base: { value: null }, px: { value: new T.Vector2() }, mixing: { value: 0.9 } });
  readonly final = this.pass(FINAL, { t: { value: null }, bloom: { value: null }, power: { value: 0.55 }, low: { value: new T.Vector3(1, 1, 1) }, high: { value: new T.Vector3(1, 1, 1) }, tune: { value: new T.Vector3(1, 1, 0) }, px: { value: new T.Vector2() }, focus: { value: 0 } });
  grade(g?: Grade) { const u = this.final.uniforms; u.low.value.set(...(g?.low ?? [1, 1, 1])); u.high.value.set(...(g?.high ?? [1, 1, 1])); u.tune.value.set(...(g?.tune ?? [1, 1, 0])); }
  /** Se apaga si el móvil no llega. */
  glow = true; /** Cuánto se desenfoca el fondo, de 0 a 1. */ focus = 1; calls = 0; tris = 0;
  constructor() { this.quad.frustumCulled = false; this.scene.add(this.quad); }
  resize(w: number, h: number, r: T.WebGLRenderer) {
    for (const t of [this.rt, ...this.small, ...this.up]) t?.dispose();
    // Formato compacto sin transparencia: la mitad de memoria que el normal, que en un móvil es lo que manda.
    const hdr = r.extensions.has('EXT_color_buffer_float'), kind = hdr ? { format: T.RGBFormat, type: T.UnsignedInt101111Type } : r.extensions.has('EXT_color_buffer_half_float') ? { type: T.HalfFloatType } : {}, make = (k: number) => new T.WebGLRenderTarget(Math.max(2, Math.round(w / k)), Math.max(2, Math.round(h / k)), { ...kind, depthBuffer: false });
    this.rt = new T.WebGLRenderTarget(Math.round(w), Math.round(h), { ...kind, samples: 4, resolveDepthBuffer: false }); this.small = [4, 10, 25].map(make); this.up = [4, 10].map(make);
  }
  private draw(r: T.WebGLRenderer, m: T.ShaderMaterial, to: T.WebGLRenderTarget | null) { this.quad.material = m; r.setRenderTarget(to); r.render(this.scene, this.cam); }
  /** Pide todos los programas gráficos a la vez, para que el móvil los prepare en paralelo y no de uno en uno. */
  prepare(r: T.WebGLRenderer, what: T.Object3D, cam: T.Camera, into?: T.Scene) { r.setRenderTarget(this.rt!); r.compile(what, cam, into); r.setRenderTarget(null); }
  render(r: T.WebGLRenderer, scene: T.Scene, cam: T.Camera) {
    const rt = this.rt!; r.setRenderTarget(rt); r.render(scene, cam); this.calls = r.info.render.calls; this.tris = r.info.render.triangles; const auto = r.autoClear; r.autoClear = false; const f = this.final.uniforms;
    if (this.glow) {
      const s = this.small, b = this.bright.uniforms, d = this.smaller.uniforms, l = this.larger.uniforms; b.t.value = rt.texture; b.px.value.set(1 / rt.width, 1 / rt.height); this.draw(r, this.bright, s[0]);
      for (let k = 1; k < s.length; k++) { d.t.value = s[k - 1].texture; d.px.value.set(1 / s[k - 1].width, 1 / s[k - 1].height); this.draw(r, this.smaller, s[k]); }
      let from = s[2]; for (let k = 1; k >= 0; k--) { l.t.value = from.texture; l.base.value = s[k].texture; l.px.value.set(0.8 / from.width, 0.8 / from.height); this.draw(r, this.larger, this.up[k]); from = this.up[k]; }
    }
    f.t.value = rt.texture; f.px.value.set(1 / rt.width, 1 / rt.height); f.focus.value = this.glow ? this.focus : 0; f.bloom.value = this.up[0].texture; f.power.value = this.glow ? 0.55 : 0; this.draw(r, this.final, null); r.autoClear = auto;
  }
}
