import * as T from 'three';
import { Rng } from '../core/rng';
import { AIR, surface } from './surface';
import { GLASS } from './mirror';

/** Todo lo que se mueve solo: llamas, motas, hierba, aves y agua. Lo mueve la tarjeta gráfica; el procesador solo pasa la hora. */
type RGB = number;
const attr = (g: T.BufferGeometry, name: string, a: number[], n: number) => g.setAttribute(name, new T.BufferAttribute(new Float32Array(a), n));

// ---------- Fuego ----------
const FIRE_V = `attribute vec3 at, tint; attribute vec2 corner, born; uniform float time; varying vec2 q; varying vec3 c; varying float s;
void main() { q = corner; c = tint; s = born.x; float z = born.y * (1. + .1 * sin(time * (7. + born.x * 6.) + born.x * 40.) + .07 * sin(time * (17. + born.x * 9.)));
  vec3 R = vec3(viewMatrix[0][0], viewMatrix[1][0], viewMatrix[2][0]), U = normalize(vec3(0., 1., 0.) + .8 * vec3(viewMatrix[0][1], viewMatrix[1][1], viewMatrix[2][1]));
  gl_Position = projectionMatrix * viewMatrix * vec4(at + R * corner.x * z * .62 + U * (corner.y - .12) * z * 1.5, 1.); }`;
const FIRE_F = `uniform sampler2D noise; uniform float time, on; varying vec2 q; varying vec3 c; varying float s;
void main() { float y = q.y, speed = 1.1 + s * .5; vec4 n = texture2D(noise, vec2(q.x * .16 + s * 3.7, y * .2 - time * speed * .32)), m = texture2D(noise, vec2(q.x * .3 - s, y * .34 - time * speed * .55));
  float x = q.x + (n.r - .5) * y * 1.9 + (m.g - .5) * y * .7, w = (1. - y) * .62 * smoothstep(-.06, .16, y) + .02, body = 1. - smoothstep(w * .45, w, abs(x)); body *= smoothstep(1., .55, y + (m.r - .5) * .7);
  float core = body * smoothstep(.75, .1, y) * (1. - smoothstep(0., w * .7, abs(x))); vec3 col = mix(c, vec3(1., .86, .5), core) * (body + core * 1.4);
  if (body < .01) discard; gl_FragColor = vec4(col * on * 1.25, 1.);
  #include <colorspace_fragment>
}`;
export class Flames {
  private at: number[] = []; private tint: number[] = []; private corner: number[] = []; private born: number[] = []; private c = new T.Color(); readonly on = { value: 1 };
  put(x: number, y: number, z: number, size: number, color: RGB) { this.c.set(color); const s = Math.abs(Math.sin(x * 3.1 + z * 7.7 + this.at.length)); for (const [a, b] of [[-1, 0], [1, 0], [1, 1], [-1, 0], [1, 1], [-1, 1]]) { this.at.push(x, y, z); this.tint.push(this.c.r, this.c.g, this.c.b); this.corner.push(a, b); this.born.push(s, size); } return this; }
  build() {
    const g = new T.BufferGeometry(); attr(g, 'position', this.at, 3); attr(g, 'at', this.at, 3); attr(g, 'tint', this.tint, 3); attr(g, 'corner', this.corner, 2); attr(g, 'born', this.born, 2);
    const m = new T.Mesh(g, new T.ShaderMaterial({ vertexShader: FIRE_V, fragmentShader: FIRE_F, uniforms: { time: AIR.time, noise: AIR.noise, on: this.on }, blending: T.AdditiveBlending, transparent: true, depthWrite: false })); m.frustumCulled = false; m.userData.own = true; m.renderOrder = 1; return m;
  }
}

// ---------- Haces de luz ----------
const SHAFT_V = `attribute vec3 from, to, tint; attribute vec4 side; uniform float time; varying vec2 q; varying vec4 c; varying vec2 s;
void main() { vec3 axis = to - from, mid = mix(from, to, side.y), across = normalize(cross(axis, cameraPosition - mid)); q = side.xy; s = vec2(side.w, length(axis)); c = vec4(tint, 1.); vec3 p = mid + across * side.x * side.z * mix(.55, 1., side.y); gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.); }`;
const SHAFT_F = `uniform sampler2D noise; uniform vec3 rayTint; uniform float time, power; varying vec2 q; varying vec4 c; varying vec2 s;
void main() { float edge = 1. - abs(q.x); edge *= edge * (3. - 2. * edge); float ends = smoothstep(0., .22, q.y) * smoothstep(1., .62, q.y);
  vec4 n = texture2D(noise, vec2(q.x * .13 + s.x * 3.7 + time * .006, q.y * .05 + time * .004)), m = texture2D(noise, vec2(q.x * .4 + s.x * 9., q.y * .35 - time * .018)); float streak = .35 + 1.1 * smoothstep(.3, .75, n.r), dusty = .7 + .6 * m.g, breath = .8 + .2 * sin(time * (.3 + s.x * .3) + s.x * 30.);
  gl_FragColor = vec4(c.rgb * rayTint * edge * ends * streak * dusty * breath * power, 1.); }`;
/** Rayos que bajan de una ventana, una copa o una grieta. Suman muy poca luz y se pintan antes que los avisos: nunca los tapan. */
export class Shafts {
  private a = { from: [] as number[], to: [] as number[], tint: [] as number[], side: [] as number[] }; private n = 0; readonly power = { value: 1 };
  put(from: [number, number, number], to: [number, number, number], width: number, color: RGB, strength = 0.16) { const c = new T.Color(color).multiplyScalar(strength), seed = Math.abs(Math.sin(++this.n * 12.9 + from[0])); for (const [x, y] of [[-1, 0], [1, 0], [1, 1], [-1, 0], [1, 1], [-1, 1]]) { this.a.from.push(...from); this.a.to.push(...to); this.a.tint.push(c.r, c.g, c.b); this.a.side.push(x, y, width, seed); } return this; }
  build() { const g = new T.BufferGeometry(); attr(g, 'position', this.a.from, 3); attr(g, 'from', this.a.from, 3); attr(g, 'to', this.a.to, 3); attr(g, 'tint', this.a.tint, 3); attr(g, 'side', this.a.side, 4); const m = new T.Mesh(g, new T.ShaderMaterial({ vertexShader: SHAFT_V, fragmentShader: SHAFT_F, uniforms: { time: AIR.time, noise: AIR.noise, power: this.power, rayTint: AIR.rayTint }, blending: T.AdditiveBlending, transparent: true, depthWrite: false, side: T.DoubleSide })); m.frustumCulled = false; m.userData.own = true; m.renderOrder = 1; return m; }
}

// ---------- Motas: cada una nace, viaja y se apaga sin que el procesador la toque ----------
const KINDS = { ember: 0, dust: 1, leaf: 2, smoke: 3, fly: 4, drip: 5, sand: 6, rain: 7, splash: 8 } as const;
export type Mote = keyof typeof KINDS;
const MOTE_V = `attribute vec3 vel, tint; attribute vec4 born; attribute float kind; uniform float time, px; varying vec3 c; varying vec3 k;
void main() { float life = born.x, seed = born.y, t = time / life + seed, a = fract(t), turn = floor(t); vec3 p = position + vel * life * a; c = tint;
  p.x += sin(time * (.5 + seed) + seed * 40.) * born.w; p.y += sin(time * (.8 + seed * .6) + seed * 70.) * born.w * .5; p.z += cos(time * (.4 + seed * .7) + seed * 25.) * born.w;
  p.xz += (fract(vec2(sin(turn * 12.9 + seed * 78.), sin(turn * 39.3 + seed * 11.)) * 437.) - .5) * step(kind, 3.5) * .5;
  float glowing = sin(a * 3.1416), z = born.z; if (kind > 2.5 && kind < 3.5) { z *= .45 + a * 1.3; glowing = min(a * 6., 1.) * (1. - a); } if (kind > 3.5 && kind < 4.5) glowing *= .35 + .65 * pow(.5 + .5 * sin(time * (1.3 + seed * 2.) + seed * 50.), 2.); if (kind > 4.5 && kind < 5.5) { p.y = position.y - 4.9 * a * a * life * life; glowing = step(.02, p.y); }
  if (kind > 6.5) { glowing = kind > 7.5 ? (1. - a) * .6 : .55; if (kind > 7.5) z *= .25 + a; }
  k = vec3(kind, glowing, seed * 6.28 + time * (1.4 + seed * 2.)); vec4 v = viewMatrix * vec4(p, 1.); gl_Position = projectionMatrix * v; gl_PointSize = z * projectionMatrix[1][1] * px / -v.z; }`;
const MOTE_F = `uniform float power; varying vec3 c; varying vec3 k;
void main() { vec2 u = gl_PointCoord * 2. - 1.; float a;
  if (k.x > 1.5 && k.x < 2.5) { float s = sin(k.z), o = cos(k.z); u = vec2(u.x * o - u.y * s, u.x * s + u.y * o); u.y /= .25 + .45 * abs(sin(k.z * .7)); a = step(length(u) + abs(u.x) * .25, .95); }
  else if (k.x > 7.5) { float d = length(u * vec2(1., 1.9)); a = smoothstep(.55, .8, d) * (1. - smoothstep(.8, 1., d)); }
  else if (k.x > 6.5) { u.x += u.y * .11; a = (1. - smoothstep(.0, .035, abs(u.x))) * (1. - smoothstep(.3, 1., abs(u.y))); }
  else if (k.x > 5.5) { a = (1. - smoothstep(.1, 1., abs(u.x))) * (1. - smoothstep(.0, .13, abs(u.y))); }
  else if (k.x > 4.5) a = (1. - smoothstep(.0, .22, abs(u.x))) * (1. - smoothstep(.2, 1., abs(u.y)));
  else { a = max(0., 1. - length(u)); a = k.x > 2.5 && k.x < 3.5 ? a * .55 : a * a * 1.3; }
  a *= k.y * power; if (a < .004) discard; gl_FragColor = vec4(c, a);
  #include <colorspace_fragment>
}`;
type Box = [number, number, number, number, number, number];
export class Motes {
  private sets = [true, false].map(add => ({ add, p: [] as number[], v: [] as number[], c: [] as number[], b: [] as number[], k: [] as number[] })); private r: Rng; readonly power = { value: 1 };
  constructor(seed = 5) { this.r = new Rng(seed); }
  /** Reparte `n` motas en una caja. `vel` en unidades por segundo; `wander`, cuánto se desvían. */
  put(kind: Mote, n: number, box: Box, o: { life: number; size: number; color: RGB[]; vel?: [number, number, number]; wander?: number }) {
    const s = this.sets[kind === 'leaf' || kind === 'smoke' ? 1 : 0], r = this.r, c = new T.Color(), v = o.vel ?? [0, 0, 0];
    for (let i = 0; i < n; i++) { const q = 0.7 + r.next() * 0.6; s.p.push(r.range(box[0], box[1]), r.range(box[2], box[3]), r.range(box[4], box[5])); s.v.push(v[0] * q, v[1] * q, v[2] * q); c.set(o.color[r.int(o.color.length)]); s.c.push(c.r, c.g, c.b); s.b.push(o.life * (0.7 + r.next() * 0.6), r.next(), o.size * (0.7 + r.next() * 0.6), o.wander ?? 0); s.k.push(KINDS[kind]); }
    return this;
  }
  build() {
    const g = new T.Group(); for (const s of this.sets) { if (!s.k.length) continue; const q = new T.BufferGeometry(); attr(q, 'position', s.p, 3); attr(q, 'vel', s.v, 3); attr(q, 'tint', s.c, 3); attr(q, 'born', s.b, 4); attr(q, 'kind', s.k, 1); const m = new T.Points(q, new T.ShaderMaterial({ vertexShader: MOTE_V, fragmentShader: MOTE_F, uniforms: { time: AIR.time, px: AIR.px, power: this.power }, transparent: true, depthWrite: false, blending: s.add ? T.AdditiveBlending : T.NormalBlending })); m.frustumCulled = false; m.userData.own = true; m.renderOrder = 1; g.add(m); } return g;
  }
}

// ---------- Hierba ----------
/** Matas de tres a cinco hojas en una sola malla. `where` dice si en ese punto crece algo y de qué color. */
export function turf(seed: number, tries: number, box: [number, number, number, number], where: (x: number, z: number, r: Rng) => { color: RGB; h: number; y?: number; flower?: RGB } | undefined) {
  const r = new Rng(seed), p: number[] = [], n: number[] = [], c: number[] = [], l: number[] = [], base = new T.Color(), tip = new T.Color();
  for (let i = 0; i < tries; i++) {
    const x = r.range(box[0], box[1]), z = r.range(box[2], box[3]), w = where(x, z, r); if (!w) continue; const ph = r.next(), y = w.y ?? 0, blades = 3 + r.int(3); base.set(w.color).multiplyScalar(0.62); tip.set(w.color).multiplyScalar(1.12);
    for (let k = 0; k < blades; k++) { const a = r.next() * 6.283, h = w.h * (0.6 + r.next() * 0.6), d = 0.05 + r.next() * 0.16, bx = x + Math.sin(a) * d, bz = z + Math.cos(a) * d, t = 0.045 + w.h * 0.05, tx = bx + Math.sin(a) * h * 0.45, tz = bz + Math.cos(a) * h * 0.45; p.push(bx - t, y, bz, bx + t, y, bz, tx, y + h, tz); for (let j = 0; j < 3; j++) { n.push(0, 1, 0.2); (j < 2 ? base : tip).toArray(c, c.length); l.push(5, j < 2 ? 0 : h * 0.42, ph); } }
    if (w.flower !== undefined) { const h = w.h * 0.95, f = 0.055; base.set(w.flower); for (const [a, b] of [[-1, 0], [1, 0], [0, 1.6]]) { p.push(x + a * f, y + h + b * f * 0.5, z + (1 - b) * f); n.push(0, 1, 0); base.toArray(c, c.length); l.push(4, h * 0.4, ph); } for (const [a, b] of [[1, 0], [-1, 0], [0, -1.6]]) { p.push(x + a * f, y + h, z + b * f); n.push(0, 1, 0); base.toArray(c, c.length); l.push(4, h * 0.4, ph); } }
  }
  const g = new T.BufferGeometry(); attr(g, 'position', p, 3); attr(g, 'normal', n, 3); attr(g, 'color', c, 3); attr(g, 'life', l, 3); const m = new T.Mesh(g, BLADE); m.receiveShadow = true; m.userData.own = true; return m;
}
const BLADE = surface({ both: true });

// ---------- Aves y mariposas ----------
/** Bandada: cada una en su órbita, con aleteo propio. */
export function flock(n: number, o: { size: number; colors: RGB[]; y: [number, number]; r: [number, number]; speed: number; flap: number; at?: [number, number][] }) {
  const g = new T.Group(), rnd = new Rng(n * 7 + 3), wing = new T.BufferGeometry(); attr(wing, 'position', [0, 0, -0.35, 0, 0, 0.4, 1, 0, -0.15], 3); attr(wing, 'normal', [0, 1, 0, 0, 1, 0, 0, 1, 0], 3);
  const all = Array.from({ length: n }, (_, k) => { const m = new T.MeshLambertMaterial({ color: o.colors[k % o.colors.length], side: T.DoubleSide }), b = new T.Group(), l = new T.Mesh(wing, m), q = new T.Mesh(wing, m); q.scale.x = -1; b.add(l, q); b.scale.setScalar(o.size); g.add(b); const c = o.at?.[k % o.at.length] ?? [rnd.range(-8, 10), rnd.range(-10, 8)]; return { b, l, q, x: c[0], z: c[1], r: rnd.range(...o.r), y: rnd.range(...o.y), s: o.speed * (0.7 + rnd.next() * 0.6) * (k % 2 ? 1 : -1), p: rnd.next() * 9, f: o.flap * (0.8 + rnd.next() * 0.5) }; });
  return { g, move: (t: number) => { for (const a of all) { const w = t * a.s / a.r + a.p, k = a.r * (1 + 0.3 * Math.sin(t * 0.31 + a.p)); a.b.position.set(a.x + Math.sin(w) * k, a.y + Math.sin(t * 0.9 + a.p) * 0.25, a.z + Math.cos(w) * k * 0.7); a.b.rotation.y = w + (a.s > 0 ? Math.PI / 2 : -Math.PI / 2); const glide = 0.35 + 0.65 * Math.max(0, Math.sin(t * 0.7 + a.p * 3)); a.l.rotation.z = Math.sin(t * a.f + a.p) * 0.9 * glide; a.q.rotation.z = -a.l.rotation.z; } } };
}

// ---------- Agua ----------
const WATER_V = `attribute vec4 flow; varying vec4 f; varying vec2 w;
#include <fog_pars_vertex>
void main() { f = flow; vec4 p = modelMatrix * vec4(position, 1.); w = p.xz; vec4 mvPosition = viewMatrix * p; gl_Position = projectionMatrix * mvPosition;
#include <fog_vertex>
}`;
const WATER_F = `uniform sampler2D noise; uniform float time, alpha, alarm, scale, pace; uniform vec3 sun; uniform vec3 deep, shallow, foam, danger, sunny; uniform sampler2D mirror; uniform mat4 mirrorAt; uniform float power, level; uniform vec4 rings[RINGS]; varying vec4 f; varying vec2 w;
#include <fog_pars_fragment>
void main() {
  // Cada capa baja por el cauce a su paso y sin volver nunca atrás: f.x cruza la corriente, f.y la sigue. Las velocidades no son múltiplos y cada capa deriva un poco de lado, así que ninguna vuelta se parece a la anterior.
  float go = time * pace; vec2 c = f.xy * scale;
  vec4 A = texture2D(noise, vec2(c.x * 1.5 + time * .0031, (c.y - go * scale * 1.55) * .62)), B = texture2D(noise, vec2(c.x * 3.1 - time * .0047 + .37, (c.y - go * scale * 1.13) * 1.37)), D = texture2D(noise, vec2(c.x * 5.2 + time * .0023, (c.y - go * scale * .71) * 1.9 + .61));
  vec4 n = A, m = B;
  if (f.w > 0.) { vec2 q = w * scale; n = mix(n, texture2D(noise, q + vec2(time * .008, time * .034)), f.w); m = mix(m, texture2D(noise, q * 2.3 + vec2(-time * .013, time * .057)), f.w); }
  // Los círculos que levanta quien pisa el agua: crecen, empujan el reflejo y se apagan.
  vec2 push = vec2(0.); float crest = 0.; for (int i = 0; i < RINGS; i++) { vec4 r = rings[i]; float age = time - r.z; if (r.w <= 0. || age > 2.6) continue; vec2 v = w - r.xy; float d = length(v) + .001, x = d - .12 - age * .95, h = sin(x * 15.) * exp(-x * x * 16.) * exp(-age * 1.5) * r.w; push += v / d * h; crest += h; }
  vec2 bent = mix(vec2(c.x * 2.1, (c.y - go * scale * 1.31) * 1.1), w * scale * 1.7 + time * vec2(-.012, .021), f.w) + (n.rg - .5) * .34; float web = smoothstep(.17, .0, texture2D(noise, bent).b) * smoothstep(.35, .75, m.r), swell = n.r * .6 + m.g * .4, lap = f.w * .12 * sin(time * .83 + w.x * .31 + n.r * 5.), edge = f.z + (swell - .5) * .5 + lap * step(.01, f.z);
  vec3 col = mix(deep, shallow, clamp(f.z * .75 + (swell - .5) * .9, 0., 1.)); col += foam * web * .15;
  // Reflejo roto por las ondas: más fuerte cuanto más rasante es la mirada, y nada bajo la espuma.
  vec3 V = normalize(cameraPosition - vec3(w.x, level, w.y)); float froth = smoothstep(.74, .97, edge + (D.r - .5) * .55 * (1. - f.w)), tilt = 1. - V.y; vec2 wave = (vec2(n.r, m.g) - .5) + (m.rg - .5) * .6 + push * 1.6;
  if (power > 0.) { vec4 g = mirrorAt * vec4(w.x, level, w.y, 1.); vec3 seen = textureLod(mirror, clamp(g.xy / g.w + wave * vec2(.07, .13), .002, .998), 1.8).rgb; col = mix(col, seen, power * (1. - froth) * clamp(.34 + 1.6 * tilt * tilt, 0., .74)); }
  vec3 N = normalize(vec3(wave.x * .9, 1., wave.y * .9)), H = normalize(V + normalize(sun)); col += sunny * pow(max(dot(N, H), 0.), 240.) * 1.6;
  // Hilos de espuma que bajan pegados a la orilla: dicen hacia dónde corre.
  float thread = smoothstep(.56, .74, D.g * .6 + B.r * .4) * smoothstep(.18, .7, f.z) * (1. - f.w); col = mix(col, foam, clamp(froth * .8 + thread * .5, 0., .85)); col = mix(col, danger, alarm * (.75 + .25 * swell)); col += foam * (smoothstep(.7, .86, m.r * .5 + n.g * .5) * .16 + clamp(crest, 0., 1.) * .5);
  gl_FragColor = vec4(col, alpha);
  #include <colorspace_fragment>
  #include <fog_fragment>
}`;
/** Últimas pisadas en el agua: dónde, cuándo y con cuánta fuerza. Las lee toda el agua que haya en pantalla. */
const RINGS = 10, rings = Array.from({ length: RINGS }, () => new T.Vector4(0, 0, -99, 0)); let ring = 0;
export const ripple = (x: number, z: number, force = 1) => { rings[ring].set(x, z, AIR.time.value, force); ring = (ring + 1) % RINGS; };
export interface Tone { deep: RGB; shallow: RGB; foam: RGB; danger?: RGB; sun?: [RGB, number, number, number]; scale?: number; pace?: number }
/** Agua que corre. Cada vértice trae cuánto cruza y cuánto baja por el cauce, lo cerca que está la orilla y si ya es mar. */
export function waterMat(o: Tone, clear = false) {
  return new T.ShaderMaterial({ vertexShader: WATER_V, fragmentShader: WATER_F, defines: { RINGS }, transparent: clear, depthWrite: !clear, fog: true, uniforms: { ...T.UniformsUtils.clone(T.UniformsLib.fog), ...GLASS, rings: { value: rings }, sunny: { value: new T.Color(o.sun?.[0] ?? 0) }, sun: { value: new T.Vector3(...(o.sun?.slice(1) ?? [0, 1, 0]) as [number, number, number]) }, time: AIR.time, noise: AIR.noise, alpha: { value: 1 }, alarm: { value: 0 }, scale: { value: o.scale ?? 0.11 }, pace: { value: o.pace ?? 1 }, deep: { value: new T.Color(o.deep) }, shallow: { value: new T.Color(o.shallow) }, foam: { value: new T.Color(o.foam) }, danger: { value: new T.Color(o.danger ?? 0) } } });
}
export function flowing(g: T.BufferGeometry, flow: (x: number, z: number) => [number, number, number, number]) { const p = g.getAttribute('position'), a: number[] = []; for (let i = 0; i < p.count; i++) a.push(...flow(p.getX(i), p.getZ(i))); attr(g, 'flow', a, 4); return g; }
