import * as T from 'three';
import { Rng } from '../core/rng';

/** Ruido que se repite sin costura: dos nubes, una red de grietas y grano fino, en los cuatro canales. */
export const noiseTex = (() => {
  const N = 256, r = new Rng(41), d = new Uint8Array(N * N * 4);
  const cloud = (cells: number, octaves: number) => { const o = new Float32Array(N * N); let amp = 1, sum = 0; for (let q = 0, c = cells; q < octaves; q++, c *= 2, amp *= 0.5) { sum += amp; const g = Float32Array.from({ length: c * c }, () => r.next()), s = c / N; for (let y = 0; y < N; y++) { const fy = y * s, y0 = Math.floor(fy), ty = fy - y0, wy = ty * ty * (3 - 2 * ty), a0 = (y0 % c) * c, a1 = ((y0 + 1) % c) * c; for (let x = 0; x < N; x++) { const fx = x * s, x0 = Math.floor(fx), tx = fx - x0, wx = tx * tx * (3 - 2 * tx), b0 = x0 % c, b1 = (x0 + 1) % c; o[y * N + x] += amp * ((g[a0 + b0] * (1 - wx) + g[a0 + b1] * wx) * (1 - wy) + (g[a1 + b0] * (1 - wx) + g[a1 + b1] * wx) * wy); } } } return o.map(v => v / sum); };
  const net = (c: number) => { const p = Array.from({ length: c * c }, () => [r.next(), r.next()]), o = new Float32Array(N * N), s = c / N; for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const fx = x * s, fy = y * s, cx = Math.floor(fx), cy = Math.floor(fy); let a = 9, b = 9; for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) { const q = p[((cy + j + c) % c) * c + (cx + i + c) % c], e = Math.hypot(cx + i + q[0] - fx, cy + j + q[1] - fy); if (e < a) { b = a; a = e; } else if (e < b) b = e; } o[y * N + x] = Math.min(1, b - a); } return o; };
  const a = cloud(4, 5), b = cloud(8, 4), c = net(7), g = cloud(64, 2), fit = (v: number) => Math.max(0, Math.min(1, (v - 0.5) * 1.9 + 0.5));
  for (let i = 0; i < N * N; i++) { d[i * 4] = fit(a[i]) * 255; d[i * 4 + 1] = fit(b[i]) * 255; d[i * 4 + 2] = c[i] * 255; d[i * 4 + 3] = g[i] * 255; }
  const t = new T.DataTexture(d, N, N); t.wrapS = t.wrapT = T.RepeatWrapping; t.magFilter = T.LinearFilter; t.minFilter = T.LinearMipmapLinearFilter; t.generateMipmaps = true; t.needsUpdate = true; return t;
})();

/** Lo que comparten todos los materiales del mundo: la hora, el viento y las nubes que pasan. */
export const AIR = { time: { value: 0 }, gust: { value: 1 }, cloud: { value: 0 }, noise: { value: noiseTex }, px: { value: 900 } };

/**
 * Viento por vértice. `life` trae tipo de material, cuánto cede y una fase propia.
 * Cada planta suma un vaivén lento a su ritmo, un temblor de hojas y una racha que cruza el lugar.
 */
const WIND = `
  if (life.y > 0.) { float ph = life.z, rate = .75 + fract(ph * 7.31) * .7, squall = .55 + .45 * sin(transformed.x * .21 + transformed.z * .13 - time * .8 + sin(time * .23) * 2.);
    float lean = (sin(time * rate + ph * 6.28) * .6 + .35) * squall, shiver = sin(time * (2.6 + fract(ph * 3.7) * 2.2) + dot(transformed, vec3(1.9, 2.3, 1.4)));
    transformed += vec3(lean + shiver * .16, -abs(lean) * .18, lean * .45 + shiver * .13) * life.y * gust; }
`;
type Shader = { uniforms: Record<string, T.IUniform>; vertexShader: string; fragmentShader: string };
const bend = (s: Shader) => { s.uniforms.time = AIR.time; s.uniforms.gust = AIR.gust; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 life; uniform float time, gust;').replace('#include <begin_vertex>', '#include <begin_vertex>' + WIND); };

/** Material del mundo: se mueve con el viento y le pasan por encima las sombras de las nubes. */
export function living<M extends T.Material>(m: M): M {
  m.onBeforeCompile = s => {
    bend(s); s.uniforms.cloud = AIR.cloud; s.uniforms.noise = AIR.noise;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vSpot;').replace('#include <project_vertex>', '#include <project_vertex>\nvSpot = (transpose(mat3(viewMatrix)) * (mvPosition.xyz - viewMatrix[3].xyz));');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vSpot; uniform sampler2D noise; uniform float time, cloud;')
      .replace('#include <color_fragment>', '#include <color_fragment>\n{ vec4 sky = texture2D(noise, vSpot.xz * .022 + vec2(time * .011, time * .006)); diffuseColor.rgb *= 1. - cloud * smoothstep(.42, .68, sky.r); }');
  };
  m.customProgramCacheKey = () => 'vivo'; return m;
}
/** La sombra se mueve con quien la da. */
export const swayDepth = (() => { const m = new T.MeshDepthMaterial(); m.onBeforeCompile = bend; m.customProgramCacheKey = () => 'vivo'; return m; })();

/** Escribe `life` en una geometría: tipo, cuánto cede cada vértice y su fase. */
export function give(g: T.BufferGeometry, kind: number, phase = 0, sway?: (x: number, y: number, z: number) => number) {
  const p = g.getAttribute('position'), a = new Float32Array(p.count * 3); for (let i = 0; i < p.count; i++) { a[i * 3] = kind; a[i * 3 + 1] = sway ? sway(p.getX(i), p.getY(i), p.getZ(i)) : 0; a[i * 3 + 2] = phase; }
  g.setAttribute('life', new T.BufferAttribute(a, 3)); return g;
}
/** Fase estable a partir del sitio: dos árboles vecinos nunca van a la par. */
export const phaseAt = (x: number, z: number) => { const v = Math.sin(x * 12.9898 + z * 78.233) * 43758.5453; return v - Math.floor(v); };
