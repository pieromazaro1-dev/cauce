import * as T from 'three';
import { Rng } from '../core/rng';
import { GLASS } from './mirror';

/** Ruido que se repite sin costura: dos nubes, una red de grietas y grano fino, en los cuatro canales. */
export const noiseTex = (() => {
  const N = 256, r = new Rng(41), d = new Uint8Array(N * N * 4);
  const cloud = (cells: number, octaves: number) => { const o = new Float32Array(N * N); let amp = 1, sum = 0; for (let q = 0, c = cells; q < octaves; q++, c *= 2, amp *= 0.5) { sum += amp; const g = Float32Array.from({ length: c * c }, () => r.next()), s = c / N; for (let y = 0; y < N; y++) { const fy = y * s, y0 = Math.floor(fy), ty = fy - y0, wy = ty * ty * (3 - 2 * ty), a0 = (y0 % c) * c, a1 = ((y0 + 1) % c) * c; for (let x = 0; x < N; x++) { const fx = x * s, x0 = Math.floor(fx), tx = fx - x0, wx = tx * tx * (3 - 2 * tx), b0 = x0 % c, b1 = (x0 + 1) % c; o[y * N + x] += amp * ((g[a0 + b0] * (1 - wx) + g[a0 + b1] * wx) * (1 - wy) + (g[a1 + b0] * (1 - wx) + g[a1 + b1] * wx) * wy); } } } return o.map(v => v / sum); };
  // Se calcula al abrir el juego: sin listas ni raíces dentro del bucle, para no retrasar la carga en un móvil.
  const net = (c: number) => { const px = new Float32Array(c * c), py = new Float32Array(c * c), o = new Float32Array(N * N), s = c / N; for (let k = 0; k < c * c; k++) { px[k] = r.next(); py[k] = r.next(); }
    for (let y = 0; y < N; y++) { const fy = y * s, cy = Math.floor(fy); for (let x = 0; x < N; x++) { const fx = x * s, cx = Math.floor(fx); let a = 99, b = 99; for (let j = -1; j < 2; j++) { const row = ((cy + j + c) % c) * c; for (let i = -1; i < 2; i++) { const q = row + (cx + i + c) % c, u = cx + i + px[q] - fx, v = cy + j + py[q] - fy, e = u * u + v * v; if (e < a) { b = a; a = e; } else if (e < b) b = e; } } o[y * N + x] = Math.min(1, Math.sqrt(b) - Math.sqrt(a)); } } return o; };
  const a = cloud(4, 5), b = cloud(8, 4), c = net(7), g = cloud(64, 2), fit = (v: number) => Math.max(0, Math.min(1, (v - 0.5) * 1.9 + 0.5));
  for (let i = 0; i < N * N; i++) { d[i * 4] = fit(a[i]) * 255; d[i * 4 + 1] = fit(b[i]) * 255; d[i * 4 + 2] = c[i] * 255; d[i * 4 + 3] = g[i] * 255; }
  const t = new T.DataTexture(d, N, N); t.wrapS = t.wrapT = T.RepeatWrapping; t.magFilter = T.LinearFilter; t.minFilter = T.LinearMipmapLinearFilter; t.generateMipmaps = true; t.needsUpdate = true; return t;
})();

/** Lo que comparten todos los materiales del mundo: la hora, el viento y las nubes que pasan. */
export const AIR = { time: { value: 0 }, gust: { value: 1 }, cloud: { value: 0 }, /** Color y fuerza de los haces de luz según la hora. */ rayTint: { value: new T.Vector3(1, 1, 1) }, noise: { value: noiseTex }, px: { value: 900 } };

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

// ---------- Materiales ----------
/** De qué está hecha cada cara. La madera guarda además hacia dónde corre la veta: 2 en x, 2.2 en y, 2.4 en z. */
export const KIND = { plain: 0, stone: 1, wood: 2, metal: 3, cloth: 4, leaf: 5, leather: 6, lit: 7, skin: 8, bone: 9, gem: 10 } as const;
/** Color reservado: lo que se pinte así es cristal encendido y brilla. */
export const LIT = 0xffd890;
/** Hasta tres focos cálidos cerca del héroe. Van dentro del material: cuestan mucho menos que las luces puntuales de la biblioteca. */
export const LAMPS = { lampAt: { value: [0, 1, 2].map(() => new T.Vector4()) }, lampHue: { value: [0, 1, 2].map(() => new T.Color()) }, lampOn: { value: 0 }, /** Pintado rápido, para lo que se ve dentro de un reflejo. */ quick: { value: 0 }, /** Medio ancho de la sala, muro del fondo y cuánta sombra se junta al pie. */ hall: { value: new T.Vector3() }, /** Quién tapa la luz de los focos: x, z, radio y alto. El primero es el héroe. */ occ: { value: Array.from({ length: 6 }, () => new T.Vector4()) }, shade: { value: 0 } };
export type Hint = 'rock' | 'tool' | 'body' | 'aldea' | 'mazmorra' | 'minas' | 'armas';
const HSL = { h: 0, s: 0, l: 0 };
/** Reconoce el material por el color y por la clase de pieza. */
export function kindOf(c: T.Color, hint: Hint, iron = false): number {
  if (c.getHex() === LIT) return KIND.lit;
  const { h, s, l } = c.getHSL(HSL, T.SRGBColorSpace), town = hint === 'aldea', body = hint === 'body', tool = hint === 'tool' || hint === 'armas';
  // En los trajes, el gris cálido es piel curtida, el muy oscuro es tela y solo el gris frío es metal.
  if (body && s < 0.2 && (l < 0.2 || h < 0.16 && s > 0.045)) return l < 0.2 ? KIND.cloth : KIND.leather;
  if (s < (body ? 0.2 : 0.17) || !body && h > 0.5 && h < 0.82 && s < 0.32) return l > 0.86 ? tool || body ? KIND.metal : KIND.stone : tool || body || iron ? KIND.metal : KIND.stone;
  if (h > 0.19 && h < 0.48) return town || hint === 'rock' ? KIND.leaf : hint === 'tool' ? KIND.leaf : KIND.cloth;
  if (h > (body ? 0.1 : 0.085) && h < 0.17 && s > 0.55 && l > (body ? 0.44 : 0.33) && l < 0.76) return town ? KIND.wood : hint === 'rock' && s < 0.72 ? KIND.stone : KIND.metal;
  if (h > 0.06 && h < 0.17 && l >= 0.58) return hint === 'rock' ? KIND.stone : body ? KIND.plain : town ? s > 0.4 ? KIND.wood : KIND.stone : KIND.cloth;
  if ((h < 0.12 || h > 0.96) && s < 0.7 && l < 0.6) return body ? KIND.leather : KIND.wood;
  return town ? KIND.wood : hint === 'rock' ? KIND.plain : KIND.cloth;
}

/** Carácter de los materiales de cada zona. */
export interface Finish { /** Musgo o liquen: color y cantidad. */ moss: [number, number]; /** Lo que se posa arriba: escarcha, arena, polvo. */ dust: [number, number]; /** Grietas, humedad y óxido, de 0 a 1. */ crack: number; wet: number; rust: number; /** Niebla baja: color, cuánta y hasta qué altura sube. */ mist: [number, number, number]; /** 0 sillar, 1 arenisca por capas, 2 mármol con vetas. */ style: 0 | 1 | 2; /** Charcos que reflejan: color, cuánto suelo cubren y si están helados. */ pool?: [number, number, boolean] }
export const FINISH: Record<'village' | 'crypt' | 'mines' | 'palace' | 'forest' | 'ruins', Finish> = {
  village: { moss: [0x6f9a3c, 0.32], dust: [0xe8d8a8, 0.1], crack: 0.5, wet: 0, rust: 0.25, mist: [0xffe8c4, 0.16, 1.6], style: 0 }, crypt: { moss: [0x4f8f7c, 0.26], dust: [0xbcd4f0, 0.16], crack: 0.75, wet: 0.35, rust: 0.55, mist: [0x8ca4dc, 0.42, 1.1], style: 0, pool: [0x9cc4e4, 0.75, true] },
  mines: { moss: [0x2f7a5c, 0.5], dust: [0x5a7a78, 0.12], crack: 0.8, wet: 1, rust: 0.95, mist: [0x7cc0bc, 0.36, 1.2], style: 0, pool: [0x1c4a50, 0.7, false] }, palace: { moss: [0x000000, 0], dust: [0xffffff, 0], crack: 0.15, wet: 0, rust: 0, mist: [0xb8a0d8, 0.22, 0.9], style: 2 },
  forest: { moss: [0x5f9a3a, 0.75], dust: [0x8aa040, 0.2], crack: 0.6, wet: 0.4, rust: 0.7, mist: [0xa8d0a4, 0.4, 1.3], style: 0, pool: [0x34443a, 0.9, false] }, ruins: { moss: [0xb09848, 0.18], dust: [0xf4dca0, 0.55], crack: 0.75, wet: 0, rust: 0.6, mist: [0xffe2a8, 0.32, 1.5], style: 1 },
};
/** Lo que ven los metales alrededor: cielo, horizonte y suelo de la zona. Un degradado calculado: sin texturas ni espera. */
export const AROUND: Record<string, [number, number, number]> = { village: [0x7fb8ea, 0xffe9c4, 0x7a9a58], crypt: [0x34447c, 0x7a8cc4, 0x232840], mines: [0x1c4a54, 0x5aa8b0, 0x16323a], palace: [0x4a3c70, 0xb8a4d8, 0x3a2f4a], forest: [0x9fd8a8, 0x5f9a70, 0x2a4428], ruins: [0x9ac8f0, 0xffe6b0, 0xc8a468] };
export const SKIN = { /** Capas de materiales, reflejos y luz propia encendidas. */ pbr: { value: 1 }, wetness: { value: 1 }, ember: { value: 1 }, /** Con el resplandor selectivo, lo que no da luz no pasa de blanco. */ calm: { value: 1 } };
const MAT = { ...SKIN, around: { value: [0, 1, 2].map(() => new T.Color()) }, moss: { value: new T.Vector4() }, dust: { value: new T.Vector4() }, wear: { value: new T.Vector4() }, pool: { value: new T.Vector4() }, ice: { value: 0 } };
export const MIST = { mist: { value: new T.Vector4() }, rise: { value: 1 }, /** 1 con la niebla de volumen. */ haze: { value: 0 }, /** Salidas del fondo que nunca se tapan: dos equis, la zeta y si las hay. */ ways: { value: new T.Vector4() }, /** Desplazamiento del ruido según la semilla de la sala, y cuánta mancha amplia lleva. */ vary: { value: new T.Vector3() } };
export function finish(zone: keyof typeof FINISH) { AROUND[zone].forEach((h, k) => MAT.around.value[k].set(h)); const f = FINISH[zone], c = new T.Color(); c.set(f.moss[0]); MAT.moss.value.set(c.r, c.g, c.b, f.moss[1]); c.set(f.dust[0]); MAT.dust.value.set(c.r, c.g, c.b, f.dust[1]); MAT.wear.value.set(f.crack, f.wet, f.rust, f.style); const p = f.pool ?? [0, 0, false]; c.set(p[0]); MAT.pool.value.set(c.r, c.g, c.b, p[1]); MAT.ice.value = p[2] ? 1 : 0; c.set(f.mist[0]); MIST.mist.value.set(c.r, c.g, c.b, f.mist[1]); MIST.rise.value = f.mist[2]; }

/** Lluvia y bruma sobre el acabado de la zona: suelo mojado, charcos en el camino y bancos más espesos. */
export function soak(wet: number, mist: number, light = 1) { const v = MIST.mist.value; v.set(v.x * light, v.y * light, v.z * light, Math.min(0.6, v.w * mist)); if (!wet) return; MAT.wear.value.y = Math.max(MAT.wear.value.y, wet * 0.9); if (wet > 0.6 && MAT.pool.value.w < 0.6) MAT.pool.value.set(0.12, 0.16, 0.2, 0.72); }

const DETAIL = `
  vec3 an = abs(vFace); bool flatTop = an.y > max(an.x, an.z); vec2 pu = flatTop ? vRest.xz : an.x > an.z ? vRest.zy : vRest.xy; pu += vary.xy * settles; float kind = vKind > 7.5 && PBR < .5 ? 0. : vKind, rough = .92, metal = 0., bump = 0., relief = .035, lay = flatTop && min(abs(vSpot.y - level), abs(vSpot.y - .03)) < .14 ? 1. : 0.; vec4 n = vec4(.5), m = vec4(.5);
  if (quick < .5) {
  #ifdef SOIL
    n = texture2D(noise, pu * .13); m = texture2D(noise, pu * .037 + .31); vec4 g = texture2D(noise, pu * .61); float ragged = (n.r - .5) * .9 + (g.g - .5) * .35;
    vec3 grass = mix(soilA, soilB, smoothstep(.3, .7, m.r * .6 + n.g * .4)) * (.82 + .3 * g.r); vec3 dirt = mix(pathA, pathB, smoothstep(.3, .75, n.r)) * (.84 + .28 * g.g); vec3 sand = sandC * (.88 + .2 * g.r);
    float way = smoothstep(.22, -.18, vColor.r + ragged), beach = smoothstep(.3, -.25, vColor.g + ragged * .8), pebble = smoothstep(.34, .46, texture2D(noise, pu * .9).b) * way * step(.62, n.g);
    diffuseColor.rgb = mix(mix(grass, dirt, way), sand, beach) * vColor.b; diffuseColor.rgb *= 1. + pebble * .16; diffuseColor.rgb *= 1. - .22 * smoothstep(.0, .5, way) * smoothstep(1., .5, way);
    bump = g.r * .5 + g.a * .25 + pebble * .5; relief = .05; rough = .96 - .5 * wear.y * way * smoothstep(.55, .7, m.g); diffuseColor.rgb *= 1. - .3 * wear.y * way * smoothstep(.55, .7, m.g);
    #ifdef DUNES
      lay = 0.; float ripple = sin(dot(pu, vec2(1.6, 5.2)) + n.r * 7.); diffuseColor.rgb *= 1. + ripple * .035; bump += ripple * .55;
    #endif
    lay *= way;
  #else
  if (kind > .5 && kind < 1.5) {
    n = texture2D(noise, pu * .23); m = texture2D(noise, pu * .06 + .17); float style = wear.w, split = smoothstep(.05, .0, n.b) * smoothstep(.52, .7, m.r) * wear.x * (flatTop ? .45 : 1.);
    if (style > 1.5) { float vein = smoothstep(.05, .0, abs(m.r - .5 + (n.g - .5) * .34)), thin = smoothstep(.03, .0, abs(m.g - .46 + (n.r - .5) * .3)); diffuseColor.rgb = mix(diffuseColor.rgb * (.94 + .12 * n.g), diffuseColor.rgb * vec3(.52, .5, .6), vein * .6 + thin * .35); rough = .3 + .22 * n.g; bump = -split * .5; shine = lay * (.82 - .4 * n.g); lay = 0.; }
    else if (style > .5) { float bed = vRest.y * 5.5 + n.r * 2.2 + m.r * 3.; float line = smoothstep(.86, 1., sin(bed)); diffuseColor.rgb *= .9 + .2 * n.g + .07 * sin(bed * .5); diffuseColor.rgb *= 1. - (flatTop ? 0. : line * .24); bump = n.g * .7 + n.a * .4 - split * 1.2 - line * (flatTop ? 0. : .6); }
    else { diffuseColor.rgb *= .8 + .3 * n.g + .1 * (n.a - .5); bump = n.g * .7 + n.a * .35 - split * 1.4; }
    diffuseColor.rgb *= 1. - split * .5;
    float damp = wear.y * smoothstep(.42, .7, m.g); if (style < .5 && wetness > .5) shine = damp * lay * (1. - ice) * .3 * smoothstep(.2, .7, n.g); rough -= damp * .5; diffuseColor.rgb *= 1. - damp * .24;
    float grow = moss.a * smoothstep(.95, 1.25, m.r * .7 + n.r * .5 + (flatTop ? .02 : .0) + smoothstep(.9, .0, vSpot.y) * .24 + split * .2); diffuseColor.rgb = mix(diffuseColor.rgb, moss.rgb * (.55 + .7 * n.g), clamp(grow * 1.4, 0., .9)); bump += grow * n.a * 1.2; rough = mix(rough, 1., grow);
  } else if (kind < 2.7 && kind > 1.5) {
    vec3 ax = kind < 2.1 ? vec3(1., 0., 0.) : kind < 2.3 ? vec3(0., 1., 0.) : vec3(0., 0., 1.); vec3 fn = normalize(vFace), run = normalize(ax - fn * dot(ax, fn) + 1e-4); float along = dot(vRest, run), across = dot(vRest, cross(fn, run));
    n = texture2D(noise, vec2(along * .07, across * .62)); m = texture2D(noise, vec2(along * .2, across * .12)); float ring = sin(across * 17. + n.r * 13. + m.g * 3.); diffuseColor.rgb *= .84 + .24 * n.g + .07 * ring; diffuseColor.rgb *= 1. - .3 * smoothstep(.62, .78, n.r) * smoothstep(.3, .8, m.r); bump = ring * .3 + n.g * .8; rough = .8 + .14 * n.g - wear.y * .25;
    float grow = moss.a * smoothstep(1.02, 1.25, m.r * .75 + n.g * .3 + (flatTop ? .2 : 0.)); diffuseColor.rgb = mix(diffuseColor.rgb, moss.rgb * (.55 + .6 * n.g), clamp(grow, 0., .75));
  } else if (kind < 3.5 && kind > 2.7) {
    n = texture2D(noise, pu * .9); m = texture2D(noise, vec2(pu.x * .35, pu.y * 2.4)); float eaten = wear.z * (.08 + .92 * settles) * smoothstep(.56, .7, n.r * .65 + n.g * .35 + (m.r - .5) * .12); diffuseColor.rgb *= .92 + .22 * m.g; metal = .82 * (1. - eaten); rough = .3 + .22 * n.g + .1 * m.r + eaten * .5; diffuseColor.rgb = mix(diffuseColor.rgb, mix(vec3(.2, .055, .018), vec3(.42, .15, .045), n.a), eaten * .85); bump = m.g * .25 + eaten * n.a * 1.6; relief = .02;
  } else if (kind < 4.5 && kind > 3.5) {
    n = texture2D(noise, pu * .5); float far = fwidth(pu.x) + fwidth(pu.y), knit = sin(pu.x * 70.) * sin(pu.y * 70.) * (1. - smoothstep(.012, .04, far)); m = texture2D(noise, vec2(pu.x * 1.3, pu.y * .16)); diffuseColor.rgb *= .84 + .26 * m.g + .09 * knit + .08 * (n.g - .5); bump = m.g * .9 + knit * .12; rough = 1.; fuzz = .55;
  } else if (kind < 5.5 && kind > 4.5) {
    n = texture2D(noise, pu * .34); m = texture2D(noise, pu * 1.1); diffuseColor.rgb *= mix(vec3(.68, .8, .72), vec3(1.2, 1.12, .82), n.r * .6 + m.g * .4); bump = m.r * 1.6; relief = .06; rough = .86; fuzz = .3;
  }
  #ifdef RICO
  else if (kind > 9.5) { // Cristal: liso, con caras que cambian de luz y un corazón más claro.
    n = texture2D(noise, pu * .8); float facetTone = .5 + .5 * dot(normalize(vFace), vec3(.36, .8, .48)); diffuseColor.rgb *= .7 + .55 * facetTone; rough = .14; relief = 0.; gemlit = .35 + .3 * smoothstep(.45, .75, n.r + .1 * sin(time * 1.4 + vSpot.x));
  } else if (kind > 8.5) { // Hueso: mate, con poros y vetas largas más oscuras.
    n = texture2D(noise, pu * .7); m = texture2D(noise, vec2(pu.x * 1.6, pu.y * .3)); float pore = smoothstep(.07, .0, texture2D(noise, pu * 2.1).b); diffuseColor.rgb *= (.86 + .2 * m.g) * mix(vec3(1.), vec3(.86, .78, .66), smoothstep(.52, .8, n.r) * .7) * (1. - pore * .16); bump = -pore * .5 + n.a * .3; relief = .014; rough = .62 + .16 * n.g;
  } else if (kind > 7.5) { // Piel: ni metal ni barniz; suave, y algo más rosada a contraluz.
    n = texture2D(noise, pu * .6); diffuseColor.rgb *= .97 + .06 * n.g; rough = .66 + .1 * n.r; relief = 0.; flesh = 1.;
  }
  #endif
  else if (kind > 6.5) { rough = .4; relief = 0.; lit = 2.6 + .5 * sin(time * 2.3 + vSpot.x * 3.1 + vSpot.z) * sin(time * 5.7 + vSpot.x);
  } else if (kind > 5.5) {
    n = texture2D(noise, pu * 1.1); m = texture2D(noise, pu * .3); float crease = smoothstep(.09, .0, n.b); diffuseColor.rgb *= (.84 + .26 * m.g) * (1. - crease * .2); bump = n.a * .5 - crease * .6; relief = .016; rough = .72 + .2 * m.r;
  } else { n = texture2D(noise, pu * .5); diffuseColor.rgb *= .95 + .1 * n.g; rough = .82; relief = 0.; }
  lay *= step(.5, kind) * step(kind, 1.5);
  float settle = dust.a * smoothstep(.55, .95, vFace.y) * smoothstep(.38, .62, m.r * .5 + n.g * .5) * step(.5, kind) * settles; diffuseColor.rgb = mix(diffuseColor.rgb, dust.rgb, settle * .7); rough = mix(rough, .95, settle);
  // El barniz de la rareza alisa el metal y un poco el cuero; piel y tela, nunca.
  { float takes = kind > 2.7 && kind < 3.5 ? 1. : kind > 5.5 && kind < 6.5 ? .45 : 0.; rough = clamp(rough - coat.w * takes, .14, 1.); glaze = coat.x * takes; diffuseColor.rgb *= 1. + min(coat.w, 0.) * takes; }
  #endif
  #ifdef RICO
  // Más contraste en suelo y muros: el grano hunde y levanta, y las grietas se leen. Nada en personajes ni objetos.
  if (vary.z * settles > 0. && kind < 2.7) { float k = vary.z * (flatTop ? 1. : .8); diffuseColor.rgb *= 1. + k * ((n.g - .5) * .34 + (n.a - .5) * .16); if (kind > .5) diffuseColor.rgb *= 1. - k * .3 * smoothstep(.07, .0, n.b) * smoothstep(.4, .65, m.r); relief *= 1. + k * .7; }
  // Manchas amplias de luz y de tono: dos escalas que no casan, para que ninguna losa se lea repetida.
  if (vary.z * settles > 0. && kind < 6.5) { vec4 wide = texture2D(noise, vSpot.xz * .017 + vary.yx * .37), mid = texture2D(noise, vSpot.zx * .071 + vary.xy * .61); float v = (wide.r - .5) * .7 + (mid.g - .5) * .45; diffuseColor.rgb *= 1. + v * vary.z * .85; diffuseColor.rgb *= mix(vec3(1.), vec3(1.07, 1., .9), clamp((wide.g - .5) * 3. * vary.z, -1., 1.)); }
  #endif
  // Sombra que se junta donde un muro o un mueble toca el suelo.
  { float foot = 0.; if (settles > .5 && lampOn > .5) { if (!flatTop) foot = .42 * exp(-max(vSpot.y, 0.) * 2.4) * step(.5, kind); else if (hall.z > 0. && vSpot.y < .5) foot = hall.z * (exp(-max(hall.x - abs(vSpot.x), 0.) * 1.5) + exp(-max(vSpot.z - hall.y, 0.) * 1.5)); } diffuseColor.rgb *= 1. - min(foot, .7); }
  // Charcos y placas de hielo: el borde nace del ruido y nunca es un círculo.
  if (lay * pool.a > 0.) { vec4 pit = texture2D(noise, vSpot.xz * .034 + .53 + vary.xy * .13), rim = texture2D(noise, vSpot.xz * .21); float deepness = pit.r + (rim.g - .5) * .16 - (1. - pool.a * .4), wet = smoothstep(.0, .05, deepness) * lay, shoreline = smoothstep(-.07, .02, deepness) * lay;
    diffuseColor.rgb *= 1. - .35 * shoreline * (1. - ice); vec3 body = pool.rgb * (.75 + .4 * rim.r) + ice * smoothstep(.06, .0, rim.b) * .3; diffuseColor.rgb = mix(diffuseColor.rgb, body, wet * mix(.62, .7, ice)); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.66, .76, .9), ice * shoreline * (1. - wet) * .26);
    rough = mix(rough, mix(.3, .3 + .3 * rim.g, ice), wet); bump *= 1. - wet; relief *= 1. - wet; shine = max(shine, wet * mix(.62, .42, ice)); }
  }
`;
/** Niebla baja: bancos que se deslizan, se espesan junto al suelo y se abren alrededor del héroe. */
export const FOG = `if (lampOn > .5) { float open = smoothstep(1.5, 6.5, distance(vSpot.xz, lampAt[0].xz));
  #ifdef RICO
  if (haze > 0.) {
    // Con volumen: lo que la mirada atraviesa de una capa que adelgaza con la altura. Dos cortes del ruido a distinta altura dan grosor al mover la cámara.
    vec3 V = normalize(cameraPosition - vSpot); float up = max(V.y, .25); vec2 lean = V.xz / up * rise, drift = vec2(time * .009, time * .005);
    float a = texture2D(noise, (vSpot.xz + lean * .3) * .031 + drift).r, b = texture2D(noise, (vSpot.xz + lean * 1.2) * .058 - drift * 1.7 + .4).g, thick = smoothstep(.3, .72, a * .62 + b * .38) * 1.25 + .05;
    float behind = smoothstep(4., 15., distance(vSpot.xz, lampAt[0].xz)) * smoothstep(1., -9., vSpot.z - lampAt[0].z); open = smoothstep(2.5, 8., distance(vSpot.xz, lampAt[0].xz));
    float gate = ways.w > .5 ? smoothstep(1., 3.6, min(distance(vSpot.xz, ways.xz), distance(vSpot.xz, ways.yz))) : 1., deepness = mist.a * thick * exp(-max(vSpot.y, 0.) / rise) / up * mix(.12, 1. + 1.3 * behind, open) * mix(.25, 1., gate);
    vec3 glowing = mist.rgb * mix(.78, 1.12, a); for (int i = 1; i < 3; i++) { vec3 to = lampAt[i].xyz - vSpot; glowing += lampHue[i] * clamp(lampAt[i].w / 34., 0., 1.) * .42 * exp(-dot(to.xz, to.xz) * .07); }
    outgoingLight = mix(outgoingLight, glowing, min(.42 + .16 * behind, 1. - exp(-deepness * haze)) * veil);
  } else
  #endif
  { float bank = smoothstep(.36, .7, sky.g * .65 + sky.b * .1 + .28 * sin(vSpot.x * .35 + vSpot.z * .22 - time * .17) * sky.r), low = exp(-max(vSpot.y, 0.) / rise); outgoingLight = mix(outgoingLight, mist.rgb * mix(.75, 1.1, sky.r), mist.a * bank * low * mix(.25, 1., open) * mix(.35, 1., settles)); } }`;
const WHITE = new T.DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1); WHITE.needsUpdate = true;
export interface Paint { map?: T.Texture | null; color?: number; tint?: boolean; flat?: boolean; both?: boolean; /** Material fijo, si la geometría no lo trae en cada cara. */ kind?: number; /** Suelo mezclado: hierba dos tonos, camino dos tonos y arena. */ soil?: [number, number, number, number, number]; dunes?: boolean; /** Trampa: la niebla apenas la cubre. */ clear?: boolean; /** Personaje: nada se le posa encima. */ body?: boolean }
/** Barniz: cuánto, filo, barrido y alisado. Luz propia: color y fuerza; negativa, brilla entero. */
const own = () => ({ drag: { value: new T.Vector3() }, coat: { value: new T.Vector4(0, 1, 0, 0) }, aura: { value: new T.Vector4() } });
/**
 * Material físico del mundo. Rugosidad, metal, vetas, grietas, musgo y óxido se calculan sobre la posición de cada cara:
 * sin descargar una sola textura, y con una sola llamada de dibujo aunque la malla mezcle piedra, madera y tela.
 */
export function surface(o: Paint = {}): T.MeshStandardMaterial {
  // Mismas opciones para todos: lo que cambia va en variables, no en variantes. Cada variante de más son décimas de espera al abrir el juego.
  const m = new T.MeshStandardMaterial({ map: o.map ?? WHITE, color: o.color ?? 0xffffff, vertexColors: true, side: o.both ? T.DoubleSide : T.FrontSide }), c = (o.soil ?? []).map(v => new T.Color(v));
  m.onBeforeCompile = s => {
    bend(s); Object.assign(s.uniforms, MAT, MIST, GLASS, LAMPS, { cloud: AIR.cloud, noise: AIR.noise, settles: { value: o.body ? 0 : 1 }, facet: { value: o.flat ? 1 : 0 }, veil: { value: o.clear ? 0.2 : o.body ? 0.3 : 1 }, tinted: { value: o.tint === false ? 0 : 1 }, fixedKind: { value: o.kind ?? -1 }, drag: m.userData.drag, coat: m.userData.coat, aura: m.userData.aura }); if (o.soil) Object.assign(s.uniforms, { soilA: { value: c[0] }, soilB: { value: c[1] }, pathA: { value: c[2] }, pathB: { value: c[3] }, sandC: { value: c[4] } });
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vSpot, vRest, vFace; flat varying float vKind; uniform float tinted, fixedKind; uniform vec3 drag;').replace('#include <color_vertex>', 'vColor = vec4(mix(vec3(1.), color, tinted), 1.);\n#ifdef USE_INSTANCING_COLOR\nvColor.rgb *= instanceColor.rgb;\n#endif').replace('#include <begin_vertex>', '#include <begin_vertex>\nvRest = position; vFace = normal; vKind = fixedKind < 0. ? life.x : fixedKind; transformed += drag * life.y;').replace('#include <project_vertex>', '#include <project_vertex>\nvSpot = transpose(mat3(viewMatrix)) * (mvPosition.xyz - viewMatrix[3].xyz);');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
      varying vec3 vSpot, vRest, vFace; flat varying float vKind; uniform sampler2D noise; uniform float time, cloud, settles; uniform vec4 moss, dust, wear, pool; uniform float ice, level, power; uniform mat4 mirrorAt; uniform sampler2D mirror; uniform vec4 lampAt[3]; uniform vec3 lampHue[3], hall; uniform float lampOn, quick, rise; uniform vec4 mist; ${o.soil ? '\n#define SOIL\nuniform vec3 soilA, soilB, pathA, pathB, sandC;' : ''} ${o.dunes ? '\n#define DUNES' : ''} ${full ? '\n#define RICO\n#define PBR pbr' : '\n#define PBR 0.'}
      uniform float facet, haze, shade, veil, pbr, wetness, ember, calm; uniform vec4 coat, aura; uniform vec3 around[3], vary; uniform vec4 ways, occ[6];`)
      .replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\n{ vec3 ax = dFdx(vViewPosition), ay = dFdy(vViewPosition); if (facet > .5) { normal = normalize(cross(ax, ay)); nonPerturbedNormal = normal; } }')
      .replace('#include <color_fragment>', (o.soil ? '' : '#include <color_fragment>\n') + 'float fuzz = 0., shine = 0., lit = 0., glaze = 0., gemlit = 0., flesh = 0.;' + DETAIL + `vec4 sky = texture2D(noise, vSpot.xz * .022 + vec2(time * .011, time * .006)); if (cloud > 0.) { diffuseColor.rgb *= 1. - cloud * smoothstep(.42, .68, sky.r); }`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = clamp(rough, .12, 1.);').replace('#include <metalnessmap_fragment>', 'float metalnessFactor = metal;')
      .replace('#include <normal_fragment_maps>', `if (relief > 0.) { relief *= clamp(fwidth(vRest.x + vRest.y + vRest.z) * 90., .3, 1.); vec2 dH = vec2(dFdx(bump), dFdy(bump)) * relief; vec3 sx = dFdx(-vViewPosition), sy = dFdy(-vViewPosition), r1 = cross(sy, normal), r2 = cross(normal, sx); float det = dot(sx, r1); normal = normalize(abs(det) * normal - sign(det) * (dH.x * r1 + dH.y * r2)); }`)
      .replace('#include <lights_fragment_maps>', `#if defined(RE_IndirectSpecular)\n if (quick < .5 && (metalnessFactor > .04 || roughnessFactor < .5 && shine * power <= 0.)) { vec3 rd = (vec4(reflect(-geometryViewDir, geometryNormal), 0.) * viewMatrix).xyz; float turn = rd.y + (n.r - .5) * .3; radiance += .6 * mix(around[1], turn > 0. ? around[0] : around[2], smoothstep(0., .3 + .7 * material.roughness, abs(turn))); }\n#endif`)
      .replace('#include <opaque_fragment>', `if (lampOn > .5) { vec3 eye = normalize(vViewPosition), sum = vec3(0.); float dim = 0.; float hard = mix(120., 10., roughnessFactor), gloss = (1. - roughnessFactor) * mix(.5, 2.6, metalnessFactor);
        for (int i = 0; i < 3; i++) { vec3 to = lampAt[i].xyz - vSpot; float d2 = dot(to, to); if (lampAt[i].w <= 0. || d2 > 121.) continue; float d = sqrt(d2), cut = 1. - d2 * d2 / 14641., fall = lampAt[i].w * cut * cut / pow(max(d, .5), 1.6); vec3 L = (viewMatrix * vec4(to / d, 0.)).xyz; float nl = dot(normal, L);
          #ifdef RICO
          if (shade > .5 && i > 0 && settles > .5 && flatTop && d2 < 110.) for (int j = 0; j < 6; j++) { vec4 o = occ[j]; if (o.z <= 0.) break; vec2 way = to.xz, from = o.xy - vSpot.xz; float at = clamp(dot(from, way) / max(dot(way, way), .01), 0., 1.), tall = vSpot.y + to.y * at, soft = .05 + .13 * at * length(way); float lost = (1. - smoothstep(max(o.z - soft, 0.), o.z + soft, length(from - way * at))) * (1. - smoothstep(o.w * .7, o.w * 1.1, tall)); dim = max(dim, lost * clamp(lampAt[i].w / 26., 0., 1.) * (1. - smoothstep(50., 110., d2))); fall *= 1. - .96 * lost; }
          #endif
          sum += lampHue[i] * fall * (diffuseColor.rgb * (1. - .6 * metalnessFactor) * max(nl * .85 + .15, 0.) * .3183 + mix(vec3(.25), diffuseColor.rgb, metalnessFactor) * gloss * pow(max(dot(normal, normalize(L + eye)), 0.), hard) * step(0., nl)); }
        outgoingLight *= 1. - dim * .7; sum *= mix(.62, 1., settles) * (1. - dim * .62); outgoingLight += sum / (1. + max(sum.r, max(sum.g, sum.b)) * mix(1.5, .5, settles)); } if (settles < .5 && lampOn > .5) { float rim = 1. - abs(dot(normal, normalize(vViewPosition))); outgoingLight = outgoingLight * 1.08 + (diffuseColor.rgb * .7 + .14) * rim * rim * rim * .75; }
        #ifdef RICO
        if (flesh > 0.) { float e = 1. - abs(dot(normal, normalize(vViewPosition))); outgoingLight += diffuseColor.rgb * vec3(.34, .1, .06) * e * e; }
        // Segunda capa lisa sobre la armadura: refleja un cielo calculado y los focos. No pinta la escena otra vez.
        if (glaze > 0. && quick < .5) { vec3 eye = normalize(vViewPosition); float nv = clamp(dot(nonPerturbedNormal, eye), 0., 1.), fres = .05 + .2 * glaze * glaze + .75 * pow(1. - nv, 4.); vec3 rd = (vec4(reflect(-eye, nonPerturbedNormal), 0.) * viewMatrix).xyz; vec3 seen = mix(around[1], rd.y > 0. ? around[0] : around[2], smoothstep(0., .35, abs(rd.y)));
          for (int i = 0; i < 2; i++) if (lampAt[i].w > 0.) { vec3 to = normalize(lampAt[i].xyz - vSpot); seen += lampHue[i] * pow(max(dot(rd, to), 0.), coat.y) * coat.y * .05; }
          float sweep = coat.z * pow(max(0., sin(dot(vSpot, vec3(.9, 1.5, .5)) * 1.6 - time * 1.7)), 26.); outgoingLight = mix(outgoingLight, seen, min(.6, glaze * fres * (.35 + .65 * wetness))) + (diffuseColor.rgb * .6 + vec3(.4, .32, .16)) * sweep * glaze * 1.1; if (ember > .5 && aura.w > 0.) outgoingLight += aura.rgb * pow(1. - nv, 3.) * glaze * .55; }
        #endif
        if (calm > .5) { float top = max(outgoingLight.r, max(outgoingLight.g, outgoingLight.b)); outgoingLight *= min(1., (1.04 - .1 * exp(-max(top - .94, 0.) * 2.)) / max(top, .94)); } outgoingLight += diffuseColor.rgb * lit;
        #ifdef RICO
        // Luz propia: el cristal entero, las runas de las piezas épicas y legendarias, y los frascos.
        if (ember > .5) { float beat = .82 + .18 * sin(time * 2.2 + vSpot.y * 2.); if (gemlit > 0.) outgoingLight += diffuseColor.rgb * gemlit * (1. + max(aura.w, 0.)); if (aura.w < 0.) outgoingLight += aura.rgb * -aura.w * beat;
          else if (aura.w > 0. && kind > .5 && kind < 6.5 && !(kind > 3.5 && kind < 4.5)) { vec4 q = texture2D(noise, pu * .27 + .11); float rune = smoothstep(.055, .012, q.b) * smoothstep(.36, .56, q.r); outgoingLight += aura.rgb * rune * aura.w * beat; } }
        #endif
\n${FOG}\n` + 'if (shine * power > 0.) { vec4 g = mirrorAt * vec4(vSpot.x, level, vSpot.z, 1.); vec2 wob = (texture2D(noise, vSpot.xz * .19 + time * .012 * (1. - ice)).rg - .5) * .045 + (n.ga - .5) * .012; vec3 seen = textureLod(mirror, clamp(g.xy / g.w + wob, .002, .998), 1.4 + ice).rgb; float tilt = 1. - normalize(cameraPosition - vSpot).y; outgoingLight = mix(outgoingLight, seen, shine * power * (.62 + 1.1 * tilt * tilt)); }\nif (fuzz > 0.) { float edge = 1. - abs(dot(normal, normalize(vViewPosition))); outgoingLight += diffuseColor.rgb * fuzz * edge * edge * edge * .6; }\n#include <opaque_fragment>');
  };
  const key = ['materia', o.soil ? 1 : 0, o.dunes ? 1 : 0].join(); m.customProgramCacheKey = () => key + full; if (!full) waiting.push(m); m.userData = { ...own(), flat: !!o.flat, tint: o.tint !== false }; return m;
}
/** La sombra se mueve con quien la da. */
export const swayDepth = (() => { const m = new T.MeshDepthMaterial(); m.onBeforeCompile = bend; m.customProgramCacheKey = () => 'vivo'; return m; })();

/** Escribe `life` en una geometría: tipo de material, cuánto cede cada vértice y su fase. Sin tipo, respeta el que hubiera. */
export function give(g: T.BufferGeometry, kind?: number | Float32Array, phase = 0, sway?: (x: number, y: number, z: number) => number, turned = false) {
  const p = g.getAttribute('position'), was = g.getAttribute('life'), a = new Float32Array(p.count * 3);
  for (let i = 0; i < p.count; i++) { let k = kind === undefined ? was?.getX(i) ?? 0 : typeof kind === 'number' ? kind : kind[i]; if (turned && k > 1.9 && k < 2.5 && Math.abs(k - 2.2) > 0.1) k = 4.4 - k; a[i * 3] = k; a[i * 3 + 1] = sway ? sway(p.getX(i), p.getY(i), p.getZ(i)) : 0; a[i * 3 + 2] = phase; }
  g.setAttribute('life', new T.BufferAttribute(a, 3)); return g;
}
/** Material de cada vértice según su color. En la madera, la veta sigue el lado largo de cada tabla. */
export function classify(g: T.BufferGeometry, colorAt: (i: number, out: T.Color) => T.Color, hint: Hint, iron = false) {
  const p = g.getAttribute('position'), ix = g.index, k = new Float32Array(p.count), c = new T.Color(), n = (ix ? ix.count : p.count) / 3, v = [new T.Vector3(), new T.Vector3(), new T.Vector3()], d = [new T.Vector3(), new T.Vector3(), new T.Vector3()];
  for (let i = 0; i < p.count; i++) k[i] = kindOf(colorAt(i, c), hint, iron);
  for (let t = 0; t < n; t++) { const id = [0, 1, 2].map(j => ix ? ix.getX(t * 3 + j) : t * 3 + j); if (k[id[0]] < 1.9 || k[id[0]] > 2.6) continue; id.forEach((q, j) => v[j].fromBufferAttribute(p, q)); d[0].subVectors(v[1], v[0]); d[1].subVectors(v[2], v[1]); d[2].subVectors(v[0], v[2]); const e = [...d].sort((a, b) => b.lengthSq() - a.lengthSq())[1], x = Math.abs(e.x), y = Math.abs(e.y), z = Math.abs(e.z), w = y >= x && y >= z ? 2.2 : x >= z ? 2 : 2.4; for (const q of id) k[q] = w; }
  return k;
}
/** Fase estable a partir del sitio: dos árboles vecinos nunca van a la par. */
export const phaseAt = (x: number, z: number) => { const v = Math.sin(x * 12.9898 + z * 78.233) * 43758.5453; return v - Math.floor(v); };

/** Para retratos e iconos: el mismo aspecto con el material sencillo de la biblioteca, que ya está listo. Solo cambia lo que se le pasa. */
const simple = new Map<string, T.MeshLambertMaterial>();
export function plain<O extends T.Object3D>(root: O): O {
  root.traverse(q => { const o = q as T.Mesh, m = o.material as T.MeshStandardMaterial; if (!o.isMesh || !m?.isMeshStandardMaterial) return; const key = [m.map?.uuid, m.color.getHex(), m.userData.tint, m.userData.flat, m.side].join(); let l = simple.get(key); if (!l) simple.set(key, l = new T.MeshLambertMaterial({ map: m.map === WHITE ? null : m.map, color: m.color, vertexColors: m.userData.tint, flatShading: m.userData.flat, side: m.side })); o.material = l; }); return root;
}
/** El material completo tarda más en prepararse la primera vez: se empieza con el sencillo y se cambia cuando el otro está listo. */
let full = true; const waiting: T.Material[] = [];
export const simpler = () => { full = false; };
/** Lo que se cree desde ahora ya es completo. */
export const richer = () => { full = true; };
/** Cambia lo que se creó sencillo, dos materiales cada vez. Dice si queda algo. */
export const enrich = () => { for (const m of waiting.splice(0, 2)) m.needsUpdate = true; return waiting.length > 0; };
/** Una muestra de cada variante, para prepararlas de fondo antes de que hagan falta. */
export function samples() {
  const g = new T.Group(), box = give(new T.BoxGeometry(), 0), soil: Paint['soil'] = [0, 0, 0, 0, 0]; for (const m of [surface(), surface({ both: true }), surface({ soil }), surface({ soil, dunes: true })]) g.add(new T.Mesh(box, m));
  const bone = new T.Bone(), s = new T.SkinnedMesh(box, surface()); s.add(bone); s.bind(new T.Skeleton([bone])); const i = new T.InstancedMesh(box, surface(), 1); g.add(s, i); for (const o of g.children) o.receiveShadow = true; return g;
}
