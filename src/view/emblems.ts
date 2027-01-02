/** Señales de las puertas en relieve: medalla de piedra, dibujo con luz propia y llamas de peligro. Una malla por puerta. */
import * as T from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { EMBLEMS, FLAME, type Piece, type Sign } from '../core/emblems';

const glowing = new T.MeshBasicMaterial({ vertexColors: true, fog: false }), made = new Map<string, T.BufferGeometry>();
/** El canto va más oscuro que la cara: es lo que hace leer el relieve. */
function slab(at: [number, number][], z: number, deep: number, hue: number) {
  const g = new T.ExtrudeGeometry(new T.Shape(at.map(([x, y]) => new T.Vector2(x, y))), { depth: deep, bevelEnabled: false }).translate(0, 0, z), n = g.getAttribute('normal'), c = new T.Color(hue), l: number[] = [];
  for (let k = 0; k < n.count; k++) { const s = n.getZ(k) > 0.5 ? 1 : 0.34 + 0.2 * Math.max(0, n.getY(k)); l.push(c.r * s, c.g * s, c.b * s); } g.setAttribute('color', new T.Float32BufferAttribute(l, 3)); g.deleteAttribute('uv'); return g;
}
const ring = (r: number, n = 12): [number, number][] => Array.from({ length: n }, (_, k) => [Math.cos((k + 0.5) / n * 6.2832) * r, Math.sin((k + 0.5) / n * 6.2832) * r]);
const put = (q: Piece, x: number, y: number, s: number) => q.at.map(([a, b]): [number, number] => [a * s + x, b * s + y]);
/** Cara hacia +z, centrada en la medalla; las llamas van debajo, en fila. */
export function emblem(sign: Sign, flames = 0): T.Mesh {
  const key = sign + flames; let g = made.get(key);
  if (!g) {
    const l = [slab(ring(1.16), -0.16, 0.14, 0xd9a441), slab(ring(1.04), -0.04, 0.05, 0x1b1526), ...EMBLEMS[sign].art.map((q, k) => slab(put(q, 0, 0, 0.8), 0.01 + k * 0.006, 0.08, q.dark ? 0x1b1526 : 0xfff1c9))];
    if (flames) { const w = flames * 0.62 + 0.3; l.push(slab([[-w / 2, -1.96], [w / 2, -1.96], [w / 2, -1.06], [-w / 2, -1.06]], -0.16, 0.13, 0x1b1526)); for (let k = 0; k < flames; k++) l.push(slab(put(FLAME, (k - (flames - 1) / 2) * 0.62, -1.54, 0.66), -0.03, 0.09, 0xff8a3c)); }
    made.set(key, g = mergeGeometries(l)); l.forEach(x => x.dispose());
  }
  const m = new T.Mesh(g, glowing); m.name = 'emblema'; m.userData.own = false; m.userData.sign = sign; m.userData.flames = flames; return m;
}
