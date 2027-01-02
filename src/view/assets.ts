import * as T from 'three';
import { trimOf } from '../core/looks';
import { CLOTHS, HAIRS, SKINS, type Hero } from '../core/hero';
import { GLTFLoader, type GLTF } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { TOOLS } from './tools';
import { SHINY } from './mirror';
import { BOOTS, fuse, helmet } from './wear';
import { KIND, classify, give, phaseAt, surface, swayDepth, type Hint } from './surface';
import { finished, polish } from './brillo';
import { layer } from './capas';
type Fine = { base: string; rarity: number };
import { detailed, levels, simplifier } from './detalle';
import { Cloth, Doll, type Ball, type Ground, type Weave } from './fisica';

export type Kit = 'mazmorra' | 'aldea' | 'armas' | 'minas';
export type CharId = 'Knight' | 'Barbarian' | 'Mage' | 'Rogue' | 'Rogue_Hooded' | 'Skeleton_Minion' | 'Skeleton_Warrior' | 'Skeleton_Rogue' | 'Skeleton_Mage';
/** Descargas por orden: lo justo para el título, los trajes y peinados, la aldea y el resto de enemigos. */
export const PACKS = { core: ['animaciones', 'mazmorra', 'armas', 'Knight', 'Skeleton_Minion'], heroes: ['Barbarian', 'Mage', 'Rogue'], film: ['Barbarian', 'Mage', 'Rogue', 'Skeleton_Warrior'], village: ['aldea', 'Barbarian', 'Mage', 'Rogue', 'Rogue_Hooded'], foes: ['Skeleton_Warrior', 'Skeleton_Rogue', 'Skeleton_Mage'], mines: ['minas'] };
/** Accesorios que ya vienen puestos y no queremos: las armas se eligen según el equipo. */
const HIDE = /Sword|Shield|Axe|Knife|Crossbow|Throwable|Wand|Staff|Spellbook|Mug|Blade|Quiver|Arrow/i;

interface Template { rig: T.Object3D; names: string[]; inverses: T.Matrix4[]; body: T.BufferGeometry; parts: Map<string, T.BufferGeometry>; dyed?: boolean; eyes?: T.BufferGeometry; map: T.Texture | null; gear?: Gear[] }
/** Pieza del equipo: malla propia unida al mismo esqueleto. `weave`, si además es tela suelta. */
export type Slot3D = 'casco' | 'pecho' | 'hombreras' | 'botas' | 'capa' | 'falda' | 'correas' | 'espalda';
interface Gear { slot: Slot3D; geo: T.BufferGeometry; weave?: Weave; bone?: string }
const templates = new Map<CharId, Template>(), kits = new Map<Kit, GLTF>(), pieces = new Map<string, { geo: T.BufferGeometry; mat: T.MeshStandardMaterial }>();
export const clips = new Map<string, T.AnimationClip>();
const realName = (o: T.Object3D) => (o.userData.name as string) ?? o.name;

/** Las figuras 3D vienen comprimidas; aquí se pasan a números normales para poder fusionarlas. */
function plain(g: T.BufferGeometry, keep: string[]) {
  const out = new T.BufferGeometry();
  for (const k of keep) {
    const a = g.getAttribute(k); if (!a) continue;
    const n = a.itemSize, arr = k === 'skinIndex' ? new Uint16Array(a.count * n) : new Float32Array(a.count * n);
    for (let i = 0; i < a.count; i++) for (let c = 0; c < n; c++) arr[i * n + c] = a.getComponent(i, c);
    out.setAttribute(k, new T.BufferAttribute(arr, n));
  }
  if (g.index) out.setIndex([...g.index.array]);
  return out;
}

const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder), jobs = new Map<string, Promise<void>>();
async function load(f: string) {
  // Un corte breve de red no debe obligar a recargar el juego.
  await simplifier; let g: GLTF; for (let k = 0; ; k++) try { g = await loader.loadAsync(`./modelos/${f}.glb`); break; } catch (e) { if (k === 2) { jobs.delete(f); throw e; } await new Promise(r => setTimeout(r, 700 * (k + 1))); }
  if (f === 'animaciones') g.animations.forEach(c => clips.set(c.name, c)); else if (f === 'mazmorra' || f === 'aldea' || f === 'armas' || f === 'minas') { g.scene.updateMatrixWorld(true); kits.set(f, g); } else templates.set(f as CharId, prepare(g));
}
export async function need(pack: keyof typeof PACKS, progress?: (k: number) => void) {
  let done = 0; const all = PACKS[pack];
  await Promise.all(all.map(f => { let j = jobs.get(f); if (!j) jobs.set(f, j = load(f)); return j.then(() => progress?.(++done / all.length)); }));
}
export const loaded = (c: CharId) => templates.has(c);

/** En los esqueletos, lo claro y cálido es hueso: ni piel ni metal. */
function osseous(g: T.BufferGeometry, map: T.Texture | null) { const uv = g.getAttribute('uv'), life = g.getAttribute('life'), c = new T.Color(), o = { h: 0, s: 0, l: 0 }; if (!map || !uv) return; for (let i = 0; i < uv.count; i++) { texel(map, uv.getX(i), uv.getY(i), c).getHSL(o, T.SRGBColorSpace); if (o.l > 0.5 && o.h > 0.04 && o.h < 0.2 && o.s < 0.6) life.setX(i, KIND.bone); } }
/** Une cuerpo, casco y capa en una sola malla: un personaje cuesta una llamada de dibujo. */
function prepare(g: GLTF): Template {
  const skinned: T.SkinnedMesh[] = [], extra: T.Mesh[] = [];
  g.scene.traverse(o => { if ((o as T.SkinnedMesh).isSkinnedMesh) skinned.push(o as T.SkinnedMesh); else if ((o as T.Mesh).isMesh && !HIDE.test(realName(o))) extra.push(o as T.Mesh); });
  const sk = skinned[0].skeleton, keys = ['position', 'normal', 'uv', 'skinIndex', 'skinWeight'], body: T.BufferGeometry[] = [], parts = new Map<string, T.BufferGeometry>(), part = (o: T.Object3D, p: T.BufferGeometry) => { body.push(p); parts.set(realName(o).replace(/^[A-Za-z]+_/, ''), p); }; let eyes: T.BufferGeometry | undefined;
  for (const m of skinned) { const p = plain(m.geometry, keys); if (/Eyes/.test(realName(m)) || (m.material as T.Material).name === 'Glow') eyes = p; else part(m, p); }
  for (const m of extra) {
    let bone = m.parent; while (bone && !sk.bones.includes(bone as T.Bone)) bone = bone.parent;
    if (!bone) continue;
    const i = sk.bones.indexOf(bone as T.Bone), p = plain(m.geometry, ['position', 'normal', 'uv']); m.updateMatrix();
    p.applyMatrix4(sk.boneInverses[i].clone().invert().multiply(m.matrix));
    const n = p.getAttribute('position').count, si = new Uint16Array(n * 4), sw = new Float32Array(n * 4);
    for (let k = 0; k < n; k++) { si[k * 4] = i; sw[k * 4] = 1; }
    p.setAttribute('skinIndex', new T.BufferAttribute(si, 4)); p.setAttribute('skinWeight', new T.BufferAttribute(sw, 4)); part(m, p);
  }
  const map = (skinned.find(m => (m.material as T.MeshStandardMaterial).map)!.material as T.MeshStandardMaterial).map;
  for (const p of body) sort(p, map, 'body'); if (skinned.some(m => /Skeleton/.test(realName(m)))) for (const p of body) osseous(p, map); for (const [n, p] of parts) if (/Cape/.test(n)) loose(p, 0.24);
  const names = sk.bones.map(b => b.name), inverses = sk.boneInverses.map(m => m.clone());
  for (const m of [...skinned, ...extra]) m.removeFromParent();
  const drop: T.Object3D[] = []; g.scene.traverse(o => { if ((o as T.Mesh).isMesh) drop.push(o); }); drop.forEach(o => o.removeFromParent());
  return { rig: g.scene, names, inverses, body: levels(mergeGeometries(body)), parts, eyes, map };
}

/** La tela cuelga de arriba: cuanto más abajo, más se queda atrás al moverse. */
function loose(g: T.BufferGeometry, most: number, top?: number) { const p = g.getAttribute('position'), l = g.getAttribute('life'); g.computeBoundingBox(); const b = g.boundingBox!, y1 = top ?? b.max.y, y0 = Math.min(b.min.y, y1 - 0.1); for (let i = 0; i < p.count; i++) { const k = Math.max(0, (y1 - p.getY(i)) / (y1 - y0)); l.setY(i, k * k * most); l.setZ(i, 0.3); } return g; }

// ---------- Héroe a medida ----------
const BODY: Record<Hero['cls'], CharId> = { warrior: 'Knight', mage: 'Mage', hunter: 'Rogue' };
/** Con ropa ligera el Guerrero no lleva placas: túnica, cinto y brazos al aire. Las corazas le ponen el cuerpo de acero. */
const LIGHT = new Set([undefined, 'mail', 'leather', 'wolf', 'scout']);
const bodyOf = (h: Hero, armor?: string): CharId => layer('mesh') && h.cls === 'warrior' && LIGHT.has(armor) && templates.has('Barbarian') ? 'Barbarian' : BODY[h.cls];
const HEAD: Record<Hero['sex'], [CharId, CharId]> = { m: ['Knight', 'Barbarian'], f: ['Rogue', 'Mage'] };
const pixels = new Map<T.Texture, Uint8ClampedArray>(), PX = 256, pixel = (id: CharId, u: number, v: number, out: T.Color) => texel(templates.get(id)!.map!, u, v, out);
function texel(map: T.Texture, u: number, v: number, out: T.Color) {
  let d = pixels.get(map);
  if (!d) { const c = document.createElement('canvas'); c.width = c.height = PX; const x = c.getContext('2d', { willReadFrequently: true })!; x.drawImage(map.image as CanvasImageSource, 0, 0, PX, PX); pixels.set(map, d = x.getImageData(0, 0, PX, PX).data); }
  const k = (Math.min(PX - 1, Math.max(0, Math.floor(v * PX))) * PX + Math.min(PX - 1, Math.max(0, Math.floor(u * PX)))) * 4;
  return out.setRGB(d[k] / 255, d[k + 1] / 255, d[k + 2] / 255, T.SRGBColorSpace);
}
/** Anota de qué está hecha cada cara, mirando el color que le toca en la lámina del paquete. */
function sort(g: T.BufferGeometry, map: T.Texture | null, hint: Hint, iron = false) { const uv = g.getAttribute('uv'); return give(g, map && uv ? classify(g, (i, c) => texel(map, uv.getX(i), uv.getY(i), c), hint, iron) : 0); }
/** Gorro con pluma del cazador, hecho por código: las figuras no traen uno. */
function cap(t: Template, cloth: string) {
  const bone = t.names.indexOf('head'), bits: [T.BufferGeometry, T.Color][] = [], main = new T.Color(cloth), dark = main.clone().multiplyScalar(0.6);
  const top = new T.CylinderGeometry(0.16, 0.6, 0.5, 9).toNonIndexed(), p = top.getAttribute('position'); for (let i = 0; i < p.count; i++) { const k = (p.getY(i) + 0.25) / 0.5; p.setZ(i, p.getZ(i) * 1.1 - k * 0.2); } bits.push([top.translate(0, 1.13, -0.06), main]);
  bits.push([new T.CylinderGeometry(0.62, 0.72, 0.13, 9).toNonIndexed().scale(1, 1, 1.14).translate(0, 0.86, -0.02), dark]);
  bits.push([new T.ConeGeometry(0.09, 0.75, 4).toNonIndexed().scale(1, 1, 0.35).rotateX(-0.75).rotateZ(-0.25).translate(0.52, 1.25, -0.28), new T.Color(0xf4e6c0)]);
  const out = bits.map(([g, c]) => { const n = g.getAttribute('position').count, col = new Float32Array(n * 3), si = new Uint16Array(n * 4), sw = new Float32Array(n * 4); g.computeVertexNormals(); for (let i = 0; i < n; i++) { c.toArray(col, i * 3); si[i * 4] = bone; sw[i * 4] = 1; } g.deleteAttribute('uv'); g.applyMatrix4(t.inverses[bone].clone().invert()); g.setAttribute('color', new T.BufferAttribute(col, 3)); give(g, KIND.cloth); g.setAttribute('skinIndex', new T.BufferAttribute(si, 4)); g.setAttribute('skinWeight', new T.BufferAttribute(sw, 4)); g.setIndex([...Array(n).keys()]); return g; });
  return mergeGeometries(out);
}
/** Pieza hecha por código sobre el cuerpo en reposo; `weigh` dice qué huesos la mueven. */
function rigged(t: Template, src: T.BufferGeometry, color: T.Color, weigh: (x: number, y: number) => [string, number][]) {
  const g = src.index ? src.toNonIndexed() : src, p = g.getAttribute('position'), n = p.count, col = new Float32Array(n * 3), si = new Uint16Array(n * 4), sw = new Float32Array(n * 4); g.computeVertexNormals(); g.deleteAttribute('uv');
  for (let i = 0; i < n; i++) { color.toArray(col, i * 3); weigh(p.getX(i), p.getY(i)).forEach(([b, w], k) => { si[i * 4 + k] = Math.max(0, t.names.indexOf(b)); sw[i * 4 + k] = w; }); }
  give(g, classify(g, (_, c) => c.copy(color), 'body')); g.setAttribute('color', new T.BufferAttribute(col, 3)); g.setAttribute('skinIndex', new T.BufferAttribute(si, 4)); g.setAttribute('skinWeight', new T.BufferAttribute(sw, 4)); g.setIndex([...Array(n).keys()]); return g;
}
/** Lo que se ve puesto, además del arma. */
export interface Wear { armor?: string; helm?: string; boots?: string }
/** Casco sujeto a la cabeza y botas que siguen a la pierna y al pie. */
function onBody(t: Template, w: Wear) {
  const out: Loose[] = [], bind = (slot: Slot3D, g: T.BufferGeometry, bone: (y: number) => string) => { const p = g.getAttribute('position'), n = p.count, si = new Uint16Array(n * 4), sw = new Float32Array(n * 4); for (let i = 0; i < n; i++) { si[i * 4] = Math.max(0, t.names.indexOf(bone(p.getY(i)))); sw[i * 4] = 1; } g.setAttribute('skinIndex', new T.BufferAttribute(si, 4)); g.setAttribute('skinWeight', new T.BufferAttribute(sw, 4)); g.setIndex([...Array(n).keys()]); out.push({ slot, geo: g }); return g; };
  if (w.helm) bind('casco', helmet(w.helm), () => 'head').applyMatrix4(t.inverses[t.names.indexOf('head')].clone().invert());
  if (w.boots) for (const s of [1, -1]) bind('botas', fuse(BOOTS[w.boots]()).translate(s * 0.17, 0, 0), y => (y > 0.16 ? 'lowerleg' : 'foot') + (s > 0 ? 'l' : 'r'));
  return out;
}
/** Lo que distingue a cada clase y sexo de lejos: hombreras, túnica, aljaba o faldón. */
function extras(t: Template, h: Hero, armor?: string) {
  const out: Loose[] = [], light = layer('mesh') && LIGHT.has(armor), f = h.sex === 'f', cloth = new T.Color(CLOTHS[h.cloth]), dark = cloth.clone().multiplyScalar(0.55), steel = new T.Color(0x8d97ab), gold = new T.Color(trimOf(h.cloth)), wood = new T.Color(0x6b4326);
  const add = (g: T.BufferGeometry, c: T.Color, w: (x: number, y: number) => [string, number][], slot: Slot3D = 'espalda') => out.push({ slot, geo: rigged(t, g, c, w) });
  // Por detrás los faldones cortos quedan bajo la capa. La falda sigue a cada pierna según el lado y la altura: se abre al correr sin partirse.
  const skirt = (top: number, low: number, r0: number, r1: number) => { const fall = (x: number, y: number): [string, number][] => { const k = 0.75 * Math.min(1, Math.max(0, (top - y) / (top - low))), l = Math.min(1, Math.max(0, 0.5 + x * 1.6)); return [['hips', 1 - k], ['upperlegl', k * l], ['upperlegr', k * (1 - l)]]; }; const h1 = top - low, tuck = (g: T.BufferGeometry) => { const p = g.getAttribute('position'); for (let i = 0; i < p.count; i++) p.setZ(i, Math.max(p.getZ(i), h.cls === 'mage' ? -9 : -0.3)); return g; }; add(tuck(new T.CylinderGeometry(r0, r1, h1, layer('mesh') ? 20 : 12, layer('mesh') ? 6 : 3, true).translate(0, low + h1 / 2, 0)), cloth, fall, 'falda'); add(tuck(new T.CylinderGeometry(r1 + 0.005, r1 + 0.03, 0.07, 12, 1, true).translate(0, low, 0)), h.cls === 'mage' ? gold : dark, fall, 'falda'); };
  if (h.cls === 'warrior' && light) {
    // Cuello de piel ancho y una hombrera de cuero: hombros grandes de lejos sin parecer acorazado.
    const fur = new T.Color(0x8b7560), pale = new T.Color(0xb39c80), hide = new T.Color(0x6e4526), w = f ? 0.9 : 1.08; for (let k = 0; k < 14; k++) { const a = k / 14 * 6.283; add(new T.ConeGeometry(0.125, 0.27, 5).rotateX(2.25).translate(0, 1.2, 0.36 * w).rotateY(a), k % 2 ? fur : pale, () => [['chest', 1]], 'hombreras'); }
    add(new T.SphereGeometry(0.25 * w, 10, 5, 0, 6.283, 0, 1.6).scale(1.15, 0.9, 1.2).rotateZ(-0.4).translate(0.42 * w, 1.17, 0), hide, () => [['upperarml', 1]], 'hombreras'); add(new T.TorusGeometry(0.265 * w, 0.03, 5, 14).rotateX(1.571).scale(1.1, 1, 1.15).rotateZ(-0.4).translate(0.42 * w, 1.15, 0), gold, () => [['upperarml', 1]], 'hombreras');
    if (f) skirt(0.62, 0.36, 0.38, 0.52); else skirt(0.58, 0.34, 0.41, 0.49);
  } else if (h.cls === 'warrior') {
    const s = f ? 0.95 : 1.4; for (const [side, x] of [['l', 1], ['r', -1]] as const) { const on = (): [string, number][] => [[`upperarm${side}`, 1]]; add(new T.SphereGeometry(0.21 * s, 9, 4, 0, 6.283, 0, 1.65).scale(1.15, 1, 1.15).rotateZ(-x * 0.35).translate(x * (f ? 0.33 : 0.37), 1.17, 0), steel, on, 'hombreras'); add(new T.CylinderGeometry(0.235 * s, 0.25 * s, 0.05, 9).rotateZ(-x * 0.35).translate(x * (f ? 0.33 : 0.37), 1.15, 0), gold, on, 'hombreras'); }
    if (f) skirt(0.62, 0.36, 0.38, 0.52);
  } else if (h.cls === 'mage' && layer('mesh')) {
    // Túnica hasta el suelo y cuello alto: una campana que se reconoce de lejos.
    if (f) skirt(0.74, 0.08, 0.34, 0.63); else skirt(0.72, 0.09, 0.4, 0.56); add(new T.CylinderGeometry(f ? 0.5 : 0.56, f ? 0.3 : 0.33, 0.3, 14, 1, true, 0.75, 4.78).translate(0, 1.32, -0.03), gold, () => [['chest', 1]], 'hombreras'); add(new T.CylinderGeometry(f ? 0.49 : 0.55, f ? 0.29 : 0.32, 0.3, 14, 1, true, 0.75, 4.78).scale(-1, 1, 1).translate(0, 1.32, -0.03), dark, () => [['chest', 1]], 'hombreras');
  } else if (h.cls === 'mage') { if (f) skirt(0.74, 0.1, 0.34, 0.6); else { skirt(0.72, 0.24, 0.41, 0.47); add(new T.CylinderGeometry(0.4, 0.3, 0.16, 10, 1, true).translate(0, 1.24, 0), gold, () => [['chest', 1]], 'hombreras'); } }
  else {
    const back = (g: T.BufferGeometry) => g.rotateZ(f ? -0.5 : 0.5).translate(f ? -0.1 : 0.1, 1.02, -0.5), on = (): [string, number][] => [['chest', 1]]; add(back(new T.CylinderGeometry(0.13, 0.1, 0.62, 8)), wood, on); add(back(new T.CylinderGeometry(0.14, 0.14, 0.06, 8).translate(0, 0.28, 0)), gold, on);
    for (const [x, z] of [[-0.05, 0.04], [0.06, 0.02], [0, -0.06]]) { add(back(new T.CylinderGeometry(0.014, 0.014, 0.3, 4).translate(x, 0.42, z)), wood, on); add(back(new T.BoxGeometry(0.09, 0.13, 0.02).translate(x, 0.55, z)), new T.Color(0xf4e6c0), on); }
    if (f) skirt(0.6, 0.4, 0.36, 0.48);
    if (layer('mesh')) {
      // Arco cruzado a la espalda, con su cuerda, y bufanda ancha: la línea del arco asoma por los dos lados.
      const bow = (g: T.BufferGeometry) => g.rotateZ(f ? 0.75 : -0.75).translate(0, 0.98, -0.62), horn = new T.Color(0x9a6a38), string = new T.Color(0xf2ead6), arc = new T.CatmullRomCurve3([[0.34, -0.86], [0.2, -0.72], [-0.1, -0.42], [-0.16, 0], [-0.1, 0.42], [0.2, 0.72], [0.34, 0.86]].map(([x, y]) => new T.Vector3(x, y, 0)));
      add(bow(new T.TubeGeometry(arc, 22, 0.034, 6)), horn, on); add(bow(new T.CylinderGeometry(0.052, 0.052, 0.24, 7).translate(-0.16, 0, 0)), dark, on); add(bow(new T.CylinderGeometry(0.009, 0.009, 1.72, 4).translate(0.34, 0, 0)), string, on);
      add(new T.TorusGeometry(0.33, 0.1, 7, 18).rotateX(1.571).scale(1, 0.85, 1).translate(0, 1.2, 0.02), cloth, on, 'hombreras');
    }
  }
  return out;
}
type Weigh = (x: number, y: number) => [string, number][];
interface Loose { slot: Slot3D; geo: T.BufferGeometry }
/** Lo que cada armadura añade al cuerpo, hecho por código para no sumar descargas. */
function outfit(t: Template, h: Hero, armor?: string) {
  const out: Loose[] = [], b = BUILD[h.cls][h.sex].chest, add = (g: T.BufferGeometry, c: number, w: Weigh = chest) => { out.push({ slot: w(0, 1)[0][0].startsWith('upperarm') ? 'hombreras' : 'pecho', geo: rigged(t, g, new T.Color(c), w) }); };
  const chest: Weigh = () => [['chest', 1]], hips: Weigh = () => [['hips', 1]], arm = (s: number): Weigh => () => [[s > 0 ? 'upperarml' : 'upperarmr', 1]], leg = (s: number): Weigh => () => [[s > 0 ? 'upperlegl' : 'upperlegr', 1]];
  const each = (f: (s: 1 | -1) => void) => { f(1); f(-1); }, plate = (r: number, y: number, c: number, sy = 1) => add(new T.SphereGeometry(r, 12, 6, 0, 3.1416, 0.35, 2.1).scale(b, sy, 0.92).translate(0, y, 0.05), c);
  const pad = (s: number, r: number, c: number, y = 1.2, x = 0.42) => add(new T.SphereGeometry(r, 9, 4, 0, 6.283, 0, 1.6).scale(1.15, 0.95, 1.2).rotateZ(-s * 0.4).translate(s * x, y, 0), c, arm(s));
  const spike = (x: number, y: number, z: number, r: number, l: number, tilt: number, c: number, w: Weigh = chest, sides = 5) => add(new T.ConeGeometry(r, l, sides).rotateZ(tilt).translate(x, y, z), c, w);
  const belt = (y: number, r: number, c: number, w: Weigh = hips) => add(new T.CylinderGeometry(r, r, 0.09, 12, 1, true).translate(0, y, 0), c, w);
  const strap = (s: number, c: number) => add(new T.TorusGeometry(0.42 * b, 0.045, 4, 16).scale(1, 1.05, 1).rotateY(1.571).rotateZ(s * 0.75).translate(0, 0.95, 0.02), c);
  switch (armor) {
    case 'plate': case 'leadheart': plate(0.42, 1.02, armor === 'plate' ? 0xaab2c0 : 0x6d6190, 0.78); add(new T.BoxGeometry(0.05, 0.4, 0.04).translate(0, 1.02, 0.44), armor === 'plate' ? 0x7d8798 : 0xb9a8d8); belt(0.63, 0.43, 0x5b4636); break;
    case 'lastlight': plate(0.43, 1, 0x6b5a48, 0.9); add(new T.IcosahedronGeometry(0.13, 0).translate(0, 1.04, 0.47), 0xffe08a); each(s => { pad(s, 0.29, 0x8a7458); spike(s * 0.5, 1.4, 0, 0.06, 0.22, -s * 0.4, 0xffe08a, arm(s), 4); }); belt(0.63, 0.43, 0x3a2c22); break;
    case 'briarheart': plate(0.43, 1, 0x4f6b3a, 0.86); add(new T.OctahedronGeometry(0.13).scale(1, 1.15, 0.6).translate(0, 1.05, 0.47), 0xe0455e); each(s => { add(new T.TorusGeometry(0.42 * b, 0.035, 4, 16).scale(1, 1.05, 1).rotateY(1.571).rotateZ(s * 0.75).translate(0, 0.95, 0.03), 0x6b4a2c); pad(s, 0.27, 0x3f5a2e); spike(s * 0.56, 1.4, 0, 0.06, 0.24, -s * 0.5, 0xd8b98a, arm(s), 4); spike(s * 0.3, 0.86, 0.43, 0.04, 0.16, -s * 1.1, 0xd8b98a, chest, 4); }); belt(0.63, 0.43, 0x54331d); break;
    case 'leather': strap(1, 0x6b4326); belt(0.63, 0.42, 0x54331d); add(new T.BoxGeometry(0.16, 0.16, 0.1).translate(0.3, 0.57, 0.33), 0x8a5a30, hips); break;
    case 'siege': plate(0.47, 1, 0x59616f, 1.05); add(new T.CylinderGeometry(0.44, 0.34, 0.2, 10, 1, true).translate(0, 1.27, 0), 0x7d8798); each(s => { pad(s, 0.36, 0x59616f, 1.2, 0.46); pad(s, 0.27, 0x7d8798, 1.31, 0.42); spike(s * 0.62, 1.42, 0, 0.07, 0.24, -s * 0.5, 0xd5dbe6, arm(s)); add(new T.BoxGeometry(0.25, 0.2, 0.1).translate(s * 0.18, 0.4, 0.2), 0x7d8798, leg(s)); }); belt(0.63, 0.45, 0x33302f); break;
    case 'wolf': for (let k = 0; k < 16; k++) { const a = k / 16 * 6.283, l = k % 2 ? 0.34 : 0.26; add(new T.ConeGeometry(0.13, l, 4).rotateX(2.5).translate(0, 1.2 - (k % 2) * 0.05, 0.42 * b).rotateY(a), k % 2 ? 0x8b7f73 : 0x5f554d); } each(s => { for (const z of [-0.12, 0.08]) spike(s * 0.55, 1.24, z, 0.13, 0.32, -s * 1.9, 0x77695d, arm(s), 4); spike(s * 0.09, 1.1, 0.47, 0.03, 0.14, 3.14, 0xf3ead2); }); belt(0.6, 0.43, 0x54331d); break;
    case 'gilded': case 'oath': { const g = armor === 'oath' ? 0xf7f0d8 : 0xe0ac3a; plate(0.45, 1, g); add(new T.CylinderGeometry(0.13, 0.13, 0.06, 10).rotateX(1.571).translate(0, 1.04, 0.47), 0xc8402e); each(s => { pad(s, 0.31, g); for (const k of [0, 1, 2]) spike(s * (0.5 + k * 0.08), 1.44 - k * 0.09, -0.06, 0.06, 0.34 - k * 0.06, -s * (0.35 + k * 0.3), 0xffe08a, arm(s), 4); }); belt(0.63, 0.44, 0xc8402e); break; }
    case 'stargown': add(new T.CylinderGeometry(0.8, 0.4, 0.5, 12, 1, true, 1.45, 3.38).translate(0, 1.42, -0.02), 0x2f3f8f); add(new T.CylinderGeometry(0.79, 0.39, 0.5, 12, 1, true, 1.45, 3.38).scale(-1, 1, 1).translate(0, 1.42, -0.02), 0xb8a0ff); for (let k = 0; k < 9; k++) add(new T.OctahedronGeometry(0.05).translate(0, 0.5 + (k % 3) * 0.24, 0.5 - (k % 3) * 0.05).rotateY((k - 4) * 0.36), 0xffe58a, (_, y) => y > 0.8 ? [['chest', 1]] : [['hips', 1]]); belt(0.74, 0.42, 0xffd45e); break;
    case 'frostmantle': case 'lastwinter': { const ice = armor === 'lastwinter' ? 0xffffff : 0x9fe2ff; add(new T.TorusGeometry(0.38, 0.13, 6, 14).rotateX(1.571).translate(0, 1.14, 0.02), 0xe6f3fb); each(s => { spike(s * 0.42, 1.44, 0, 0.1, 0.44, -s * 0.4, ice); spike(s * 0.56, 1.34, 0.08, 0.08, 0.34, -s * 0.8, 0x6cc4f0); spike(s * 0.4, 1.36, -0.16, 0.08, 0.3, -s * 0.25, 0x6cc4f0); }); add(new T.OctahedronGeometry(0.1).translate(0, 1.1, 0.5), 0x6cc4f0); break; }
    case 'emberrobe': add(new T.BoxGeometry(0.3, 0.74, 0.04).translate(0, 0.74, 0.47), 0xd9481f, (_, y) => [['chest', Math.max(0, Math.min(1, (y - 0.4) * 1.5))], ['hips', 1 - Math.max(0, Math.min(1, (y - 0.4) * 1.5))]]); each(s => { for (const [x, r, l, c] of [[0.4, 0.12, 0.34, 0xe2561f], [0.54, 0.1, 0.26, 0xffa02e], [0.44, 0.06, 0.44, 0xffd45e]] as const) spike(s * x, 1.36, 0, r, l, -s * 0.3, c, chest, 6); }); belt(0.74, 0.43, 0xffa02e); break;
    case 'shade': case 'moonless': { const c = armor === 'shade' ? 0x2b2740 : 0x14121e; add(new T.TorusGeometry(0.36, 0.13, 6, 14).rotateX(1.571).translate(0, 1.24, 0.02), c); add(new T.CylinderGeometry(0.4, 0.66, 0.42, 12, 1, true).translate(0, 1.06, 0), c); for (let k = 0; k < 12; k++) add(new T.ConeGeometry(0.14, 0.24, 3).rotateX(3.1416).translate(0, 0.78, 0.63).rotateY(k * 0.5236), c); add(new T.OctahedronGeometry(0.08).translate(0, 1.16, 0.55), armor === 'shade' ? 0x9d7bff : 0xffffff); break; }
    case 'scales': for (let r = 0; r < 4; r++) for (let k = 0; k < 9; k++) add(new T.ConeGeometry(0.1, 0.2, 4).scale(1, 1, 0.45).rotateX(3.1416 - 0.15).translate(0, 1.16 - r * 0.14, 0.42 * b).rotateY((k - 4 + (r % 2) * 0.5) * 0.36), r % 2 ? 0x3f8f74 : 0x57b592); each(s => pad(s, 0.28, 0x3f8f74)); belt(0.62, 0.43, 0xd9a640); break;
    case 'scout': strap(1, 0x7a4a26); strap(-1, 0x54331d); pad(1, 0.3, 0xa0622f); each(s => add(new T.BoxGeometry(0.17, 0.19, 0.13).translate(s * 0.34, 0.54, 0.26), 0xa0622f, hips)); add(new T.CylinderGeometry(0.07, 0.07, 0.05, 8).rotateX(1.571).translate(0, 0.97, 0.47), 0xffd45e); belt(0.62, 0.43, 0x54331d); break;
  }
  return out;
}
/** Talla del cuerpo por clase y sexo. Solo mueve la piel: huesos y animaciones quedan intactos. */
const BUILD: Record<Hero['cls'], Record<Hero['sex'], { chest: number; waist: number; hip: number; arm: number; leg: number }>> = {
  warrior: { m: { chest: 1.16, waist: 1.02, hip: 1, arm: 1.2, leg: 1.14 }, f: { chest: 0.98, waist: 0.8, hip: 1.05, arm: 0.95, leg: 1 } },
  mage: { m: { chest: 1, waist: 0.98, hip: 0.96, arm: 1, leg: 1 }, f: { chest: 0.88, waist: 0.76, hip: 1, arm: 0.82, leg: 0.9 } },
  hunter: { m: { chest: 1.04, waist: 0.9, hip: 0.94, arm: 0.98, leg: 1 }, f: { chest: 0.87, waist: 0.76, hip: 1.02, arm: 0.8, leg: 0.9 } },
};
function resize(h: Hero, name: string, pos: T.BufferAttribute) {
  const b = BUILD[h.cls][h.sex], at = (y: number, c: number, s: number) => Math.exp(-(((y - c) / s) ** 2));
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
    if (name === 'Body') { const k = 1 + (b.chest - 1) * at(y, 1.15, 0.2) + (b.waist - 1) * at(y, 0.82, 0.17) + (b.hip - 1) * at(y, 0.52, 0.14); pos.setX(i, x * k); pos.setZ(i, z * k); }
    else if (name.startsWith('Arm')) { pos.setY(i, 1.11 + (y - 1.11) * b.arm); pos.setZ(i, z * b.arm); }
    else if (name.startsWith('Leg')) { const c = Math.sign(x) * 0.17; pos.setX(i, c + (x - c) * b.leg); pos.setZ(i, z * b.leg); }
  }
}
/** Tiras del cinto que cuelgan a un lado. */
function tails(t: Template, h: Hero): Loose[] {
  const c = new T.Color(h.cls === 'mage' ? trimOf(h.cloth) : h.cls === 'warrior' ? 0x7a4a28 : CLOTHS[h.cloth]).multiplyScalar(h.cls === 'hunter' ? 0.75 : 1), z = h.cls === 'mage' ? 0.5 : 0.44, low = h.cls === 'mage' ? 0.42 : 0.34;
  return [{ slot: 'correas', geo: rigged(t, new T.BoxGeometry(0.12, low, 0.025, 2, 6, 1).rotateX(-0.06).translate(h.sex === 'f' ? -0.16 : 0.16, 0.62 - low / 2, z), c, () => [['hips', 1]]) }];
}
/** Parte cada triángulo en cuatro, repartiendo lo que lleve cada vértice: una tela necesita pliegues. */
function finer(g: T.BufferGeometry): T.BufferGeometry {
  const ix = g.index!.array, names = Object.keys(g.attributes), old = names.map(n => g.getAttribute(n)), extra = names.map(() => [] as number[]), mid = new Map<string, number>(), out: number[] = []; let n = old[0].count;
  const half = (a: number, b: number) => { const k = a < b ? `${a},${b}` : `${b},${a}`, had = mid.get(k); if (had !== undefined) return had; old.forEach((o, j) => { for (let c = 0; c < o.itemSize; c++) extra[j].push(/^skin/.test(names[j]) || names[j] === 'life' && !c ? v(j, a, c) : (v(j, a, c) + v(j, b, c)) / 2); }); mid.set(k, n); return n++; }, v = (j: number, i: number, c: number) => i < old[j].count ? old[j].getComponent(i, c) : extra[j][(i - old[j].count) * old[j].itemSize + c];
  for (let i = 0; i < ix.length; i += 3) { const [a, b, c] = [ix[i], ix[i + 1], ix[i + 2]], x = half(a, b), y = half(b, c), z = half(c, a); out.push(a, x, z, x, b, y, z, y, c, x, y, z); }
  const r = new T.BufferGeometry(); names.forEach((m, j) => { const o = old[j], a = m === 'skinIndex' ? new Uint16Array(n * o.itemSize) : new Float32Array(n * o.itemSize); for (let i = 0; i < n; i++) for (let c = 0; c < o.itemSize; c++) a[i * o.itemSize + c] = v(j, i, c); r.setAttribute(m, new T.BufferAttribute(a, o.itemSize)); }); r.setIndex(out); return r;
}
/** Marca qué es ropa: el color de la armadura no debe teñir piel ni pelo. */
const cloths = (g: T.BufferGeometry, is: (i: number) => boolean) => { g.setAttribute('cloth', new T.BufferAttribute(Float32Array.from({ length: g.getAttribute('position').count }, (_, i) => is(i) ? 1 : 0), 1)); return g; };
const lum = (c: T.Color) => c.r * 0.3 + c.g * 0.59 + c.b * 0.11;
/**
 * Los trajes comparten esqueleto y cuadrícula de color: se toma cuerpo de una clase, cabeza de un peinado,
 * y se tiñen piel, pelo y ropa conservando las sombras originales. Todo queda en una sola malla.
 */
function heroTemplate(h: Hero, wear: Wear): Template {
  const { armor, helm } = wear;
  const id = bodyOf(h, armor), base = templates.get(id)!, headId = HEAD[h.sex][h.style], c = new T.Color(), geos: T.BufferGeometry[] = [], gear: Gear[] = [];
  const add = (from: CharId, name: string) => {
    const src = templates.get(from)!, g0 = src.parts.get(name); if (!g0) return; const g = g0.clone(), uv = g.getAttribute('uv'), pos = g.getAttribute('position') as T.BufferAttribute, si = g.getAttribute('skinIndex') as T.BufferAttribute, col = new Float32Array(pos.count * 3), skin = new Set<number>(), life = g.getAttribute('life');
    const map = src.names.map(n => Math.max(0, base.names.indexOf(n))), head = name === 'Head', wide = from === 'Knight' ? 2 : 4, detail = layer('mesh'), cape = name === 'Cape' && from === 'Mage';
    for (let i = 0; i < pos.count; i++) {
      const u = uv.getX(i), v = uv.getY(i), cx = Math.floor(u * 16), cy = Math.floor(v * 8); pixel(from, u, v, c);
      const dye = (hex: string, ref: number) => { const k = lum(c) / ref; c.set(hex).multiplyScalar(Math.min(1.35, k)); };
      if (cx < 2 && cy < 2) { skin.add(i); life.setX(i, KIND.skin); dye(SKINS[h.skin], 0.57); } else if (head && cx < 4 && cy < 2) { life.setX(i, 0); dye(HAIRS[h.hair], { Knight: 0.47, Barbarian: 0.24, Mage: 0.014, Rogue: 0.13 }[from as 'Knight'] ?? 0.2); }
      else if (cy > 1 && cy < 4 && (cx < wide || cape)) { life.setX(i, KIND.cloth); dye(CLOTHS[h.cloth], { Knight: 0.14, Mage: cape ? 0.13 : 0.08, Rogue: 0.13 }[from as 'Knight'] ?? 0.15); }
      // El pelo largo de la nuca también se mece.
      if (head && !skin.has(i) && cx < 4 && cy < 2 && pos.getZ(i) < 0 && pos.getY(i) < 1.35) { life.setY(i, Math.min(0.09, (1.35 - pos.getY(i)) * 0.16)); life.setZ(i, 0.6); }
      c.toArray(col, i * 3); for (let k = 0; k < 4; k++) si.setComponent(i, k, map[si.getComponent(i, k)]);
    }
    resize(h, name, pos);
    g.deleteAttribute('uv'); g.setAttribute('color', new T.BufferAttribute(col, 3)); cloths(g, i => !head && !skin.has(i));
    if (name === 'Cape' && detail) gear.push({ slot: 'capa', geo: finer(g), weave: { kind: 'sheet', nu: 6, nv: 8, memory: 0.012, room: 1.32 }, bone: 'chest' }); else geos.push(g);
  };
  for (const n of ['Body', 'ArmLeft', 'ArmRight', 'LegLeft', 'LegRight', 'Cape']) add(id, n);
  add(headId, 'Head'); if (h.hat && !helm && h.cls !== 'hunter') add(id, h.cls === 'mage' ? 'Hat' : 'Helmet');
  if (h.hat && !helm && h.cls === 'hunter') geos.push(cloths(cap(base, CLOTHS[h.cloth]), () => true));
  const more = [...extras(base, h, armor).map(o => { const g = o.geo; g.computeBoundingBox(); return { ...o, geo: cloths(g.boundingBox!.min.y < 0.5 ? loose(g, 0.13, 0.66) : g, () => true) }; }), ...[...outfit(base, h, armor), ...onBody(base, wear)].map(o => ({ ...o, geo: cloths(o.geo, () => false) }))];
  if (!layer('mesh')) geos.push(...more.map(o => o.geo));
  else {
    more.push(...tails(base, h).map(o => ({ ...o, geo: cloths(loose(o.geo, 0.13), () => true) })));
    const bySlot = new Map<Slot3D, T.BufferGeometry[]>(); for (const o of more) bySlot.set(o.slot, [...bySlot.get(o.slot) ?? [], o.geo]);
    for (const [slot, l] of bySlot) gear.push({ slot, geo: l.length > 1 ? mergeGeometries(l) : l[0], ...(slot === 'falda' ? { weave: { kind: 'tube' as const, nu: 12, nv: 4, memory: 0.05 }, bone: 'hips' } : slot === 'correas' ? { weave: { kind: 'sheet' as const, nu: 1, nv: 5, memory: 0.01, room: 1.4 }, bone: 'hips' } : {}) });
  }
  return { ...base, body: levels(mergeGeometries(geos)), dyed: true, eyes: undefined, map: null, gear };
}

export function piece(kit: Kit, name: string, skip = '') {
  const key = kit + name + skip, hit = pieces.get(key); if (hit) return hit;
  // Las herramientas de las Minas están hechas por código: se piden igual que las demás.
  if (name[0] === '~') { const own = { geo: TOOLS[name](), mat: material(null, true) }; pieces.set(key, own); return own; }
  const root = kits.get(kit)!.scene.children.flatMap(c => [c, ...c.children]).find(o => realName(o) === '#' + name);
  if (!root) throw new Error('Falta la pieza ' + name);
  const inv = root.matrixWorld.clone().invert(), geos: T.BufferGeometry[] = []; let map: T.Texture | null = null;
  root.traverse(o => { const m = o as T.Mesh; if (!m.isMesh || skip && realName(o).includes(skip)) return; const p = plain(m.geometry, ['position', 'normal', 'uv']); p.applyMatrix4(inv.clone().multiply(m.matrixWorld)); geos.push(p); map = (m.material as T.MeshStandardMaterial).map; });
  const made = { geo: sort(geos.length > 1 ? mergeGeometries(geos) : geos[0], map, kit, /chest|barrel|keg|sword|shield|key|coin|torch|grate|gated|anvil|rack|pick/.test(name)), mat: material(map, kit === 'armas') }; pieces.set(key, made); return made;
}
const mats = new Map<T.Texture | null, T.MeshStandardMaterial>();
/** Lo que se lleva en la mano está cuidado: ni polvo encima ni casi óxido. */
const held = new Map<T.Texture | null, T.MeshStandardMaterial>();
function material(map: T.Texture | null, carried = false) { const all = carried ? held : mats; let m = all.get(map); if (!m) { m = surface({ map, body: carried }); all.set(map, m); } return m; }
const white = (g: T.BufferGeometry, c: T.Color) => { const n = g.getAttribute('position').count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) c.toArray(a, i * 3); g.setAttribute('color', new T.BufferAttribute(a, 3)); return g; };
export function prop(kit: Kit, name: string, scale = 1) { const p = piece(kit, name), g = p.geo.getAttribute('color') ? p.geo : white(p.geo, new T.Color(1, 1, 1)); const m = new T.Mesh(g, p.mat); m.scale.setScalar(scale); return m; }

/** Una parte móvil de una pieza, por ejemplo las aspas del molino: su malla y dónde va sujeta. */
export function part(kit: Kit, root: string, name: string) {
  const top = kits.get(kit)!.scene.children.flatMap(c => [c, ...c.children]).find(o => realName(o) === '#' + root)!; let m!: T.Mesh; top.traverse(o => { if (realName(o) === name) m = o as T.Mesh; });
  const own = top.matrixWorld.clone().invert().multiply(m.matrixWorld), at = new T.Vector3().setFromMatrixPosition(own), g = plain(m.geometry, ['position', 'normal', 'uv']).applyMatrix4(own.setPosition(0, 0, 0));
  sort(g, (m.material as T.MeshStandardMaterial).map, kit); return { mesh: new T.Mesh(white(g, new T.Color(1, 1, 1)), material((m.material as T.MeshStandardMaterial).map)), at };
}
/** Cuánto cede cada pieza al viento: copas, telas y plantas; la piedra y las casas, nada. */
function yields(name: string, y0: number, h: number): ((x: number, y: number) => number) | undefined {
  const up = (y: number) => Math.max(0, (y - y0) / h);
  if (/^tree/.test(name)) return (_, y) => up(y) ** 1.6 * h * 0.05;
  if (/^banner/.test(name)) return (_, y) => (1 - up(y)) ** 1.3 * 0.11;
  if (/^flag/.test(name)) return (_, y) => up(y) * 0.12;
  if (/^water/.test(name)) return () => 0.07;
  if (/^tent/.test(name)) return (_, y) => up(y) * 0.05;
  return undefined;
}
const crests = new Map<string, T.Vector3>();
/** El punto más alto de una pieza: ahí arde su mecha. */
function crest(kit: Kit, name: string) { let v = crests.get(name); if (!v) { const p = piece(kit, name).geo.getAttribute('position'); v = new T.Vector3(0, -9, 0); for (let i = 0; i < p.count; i++) if (p.getY(i) > v.y) v.fromBufferAttribute(p, i); crests.set(name, v); } return v; }

/** Junta todo el decorado quieto en una malla por textura. */
export class Batch {
  private parts = new Map<T.Material, T.BufferGeometry[]>();
  /** Mechas encendidas por el camino: el lugar les pone llama. */
  readonly wicks: T.Vector3[] = [];
  add(kit: Kit, name: string, x: number, z: number, o: { y?: number; rot?: number; s?: number; sx?: number; sy?: number; tint?: number; skip?: string } = {}) {
    const p = piece(kit, name, o.skip), g = p.geo.clone(), s = o.s ?? 1, put = new T.Matrix4().compose(new T.Vector3(x, o.y ?? 0, z), new T.Quaternion().setFromAxisAngle(new T.Vector3(0, 1, 0), o.rot ?? 0), new T.Vector3(s * (o.sx ?? 1), s * (o.sy ?? 1), s));
    g.applyMatrix4(put); g.computeBoundingBox(); const b = g.boundingBox!; give(g, undefined, phaseAt(x, z), yields(name, b.min.y, b.max.y - b.min.y), Math.abs(Math.sin(o.rot ?? 0)) > 0.707); if (/^(candle|torch)/.test(name)) this.wicks.push(crest(kit, name).clone().applyMatrix4(put));
    white(g, new T.Color(o.tint ?? 0xffffff)); const l = this.parts.get(p.mat) ?? []; l.push(g); this.parts.set(p.mat, l); return this;
  }
  build() { const g = new T.Group(); for (const [mat, l] of this.parts) { const m = new T.Mesh(mergeGeometries(l), mat); m.receiveShadow = true; m.castShadow = true; m.customDepthMaterial = swayDepth; m.userData.own = true; g.add(m); l.forEach(x => x.dispose()); } return g; }
}

/** Postura propia sobre la animación común. Ángulos en radianes; `sway` y `twist` siguen el paso. */
interface Gait { idle: string; run: string; walk: string; pace: number; lean: [number, number]; arms: [number, number]; head: number }
const GAIT: Record<Hero['cls'], Gait> = {
  warrior: { idle: 'Idle', run: 'Running_A', walk: 'Walking_A', pace: 0.94, lean: [0.03, 0.1], arms: [0.24, 0.2], head: 0 },
  mage: { idle: 'Idle', run: 'Running_A', walk: 'Walking_C', pace: 0.9, lean: [-0.06, -0.03], arms: [0.04, 0.1], head: 0.05 },
  hunter: { idle: 'Idle', run: 'Running_B', walk: 'Walking_C', pace: 1.05, lean: [0.17, 0.2], arms: [0.02, 0], head: -0.14 },
};
const LIMB = { m: { sway: [0.02, 0.03], twist: [0.03, 0.13], arms: 0.05, tilt: 0 }, f: { sway: [0.05, 0.13], twist: [0.015, 0.05], arms: -0.07, tilt: 0.09 } } as const;
const AXES = [new T.Vector3(1, 0, 0), new T.Vector3(0, 1, 0), new T.Vector3(0, 0, 1)], Q = new T.Quaternion(), V = new T.Vector3();

/** En qué momento del ciclo apoya cada pie, izquierdo y derecho. Medido en el esqueleto: el talón o la punta a ras de suelo. */
const CONTACT: Record<string, [number, number]> = { Running_A: [0.175, 0.675], Running_B: [0.14, 0.64], Walking_A: [0, 0.5], Walking_C: [0.985, 0.485] };
export const GHOSTLY = 3;
/** Solo se pinta detrás de algo que esté al menos a un paso por delante: ni el propio cuerpo ni la hierba la encienden. */
const GHOST = new T.ShaderMaterial({ depthFunc: T.GreaterDepth, depthWrite: false, vertexShader: `varying float rim;
#include <common>
#include <skinning_pars_vertex>
void main() {
#include <beginnormal_vertex>
#include <skinbase_vertex>
#include <skinnormal_vertex>
#include <begin_vertex>
#include <skinning_vertex>
vec4 at = modelViewMatrix * vec4(transformed, 1.); vec3 n = normalize(normalMatrix * objectNormal); rim = 1. - abs(dot(n, normalize(-at.xyz))); gl_Position = projectionMatrix * at; vec4 q = projectionMatrix * (at + vec4(0., 0., 1.1, 0.)); gl_Position.z = q.z / q.w * gl_Position.w; }`,
  fragmentShader: `varying float rim; void main() { gl_FragColor = vec4(mix(vec3(.1, .14, .3), vec3(.62, .86, 1.), smoothstep(.35, .85, rim)), 1.); }` });
const DUSK = new T.Color(0x3c2f78);
export class Actor {
  readonly root = new T.Group();
  readonly mat: T.MeshStandardMaterial;
  readonly bones = new Map<string, T.Bone>();
  private mixer: T.AnimationMixer;
  private action?: T.AnimationAction;
  private name = '';
  private skeleton: T.Skeleton;
  private eyes?: T.MeshBasicMaterial;
  flash = 0; glow = new T.Color(0);
  /** Material de cada pieza del equipo, por ranura. */
  readonly skins: Partial<Record<Slot3D, T.MeshStandardMaterial>> = {}; readonly cloths: { c: Cloth; bone: T.Bone; bind: T.Matrix4 }[] = []; private worn: T.BufferGeometry[] = []; doll?: Doll; private kick = { x: 0, z: 0, vx: 0, vz: 0 };
  private own?: T.BufferGeometry;
  private plain?: Float32Array; private who?: Hero; private blend = 1; private rest = new Map<string, { bone: T.Bone; saved: T.Quaternion; axes: T.Vector3[] }>();
  constructor(id: CharId | Hero, o: { tint?: number; scale?: number; eyes?: number; wear?: Wear } = {}) {
    const t = typeof id === 'string' ? templates.get(id)! : heroTemplate(id, o.wear ?? {}), rig = t.rig.clone(true); rig.traverse(b => this.bones.set(b.name, b as T.Bone));
    this.skeleton = new T.Skeleton(t.names.map(n => this.bones.get(n)!), t.inverses);
    this.mat = surface({ map: t.map, color: o.tint, tint: !!t.dyed, body: true }); if (t.dyed) this.own = t.body;
    const add = (g: T.BufferGeometry, m: T.Material, name = '') => { const s = new T.SkinnedMesh(g, m); s.name = name; s.bind(this.skeleton, new T.Matrix4()); s.frustumCulled = false; s.castShadow = true; if (layer('mesh')) detailed(s); rig.add(s); };
    add(t.body, this.mat);
    for (const q of t.gear ?? []) { const m = this.skins[q.slot] = surface({ body: true, both: !!q.weave }); m.userData.drag = this.mat.userData.drag; if (q.weave && layer('physics')) { const c = new Cloth(q.geo, m, q.weave); c.mesh.name = q.slot; this.cloths.push({ c, bone: this.bones.get(q.bone!)!, bind: t.inverses[t.names.indexOf(q.bone!)] }); this.root.add(c.mesh); } else { add(levels(q.geo), m, q.slot); } this.worn.push(q.geo); }
    if (t.eyes) add(t.eyes, this.eyes = new T.MeshBasicMaterial({ color: o.eyes ?? 0x7ff0ff }));
    this.root.add(rig); this.root.scale.setScalar((o.scale ?? 1) * 0.92); this.mixer = new T.AnimationMixer(rig); if (typeof id !== 'string') { this.who = id; for (const n of ['hips', 'spine', 'chest', 'head', 'upperarml', 'upperarmr', 'upperlegl', 'upperlegr']) this.learn(t, n); } else for (const n of ['spine', 'chest', 'head']) this.learn(t, n); this.stand();
  }
  /** Silueta del cuerpo allí donde algo lo tapa. Va en su propia capa: los reflejos y las fotos no la ven. */
  ghost() {
    // Primero la sala, luego la silueta y al final el cuerpo: así no se tapa a sí mismo. Cada grupo lleva su propio orden.
    const l: T.SkinnedMesh[] = []; this.root.traverse(o => { if ((o as T.Group).isGroup) o.renderOrder = 1; const s = o as T.SkinnedMesh; if (s.isSkinnedMesh && s.material !== this.eyes) l.push(s); }); for (const s of l) { const g = new T.SkinnedMesh(s.geometry, GHOST); g.name = 'silueta'; g.bind(s.skeleton, s.bindMatrix); g.frustumCulled = false; g.layers.set(GHOSTLY); g.renderOrder = -1; s.parent!.add(g); } }
  /** Desvanecido: todo el cuerpo en sombra. Solo cambia el color, para no preparar otro material en plena pelea. */
  shade(on: boolean) { for (const m of [this.mat, ...Object.values(this.skins)]) { const was = (m.userData.lit ??= m.color.clone()) as T.Color; if (on) m.color.copy(was).multiply(DUSK); else m.color.copy(was); } }
  /** Guarda hacia dónde apuntan los ejes del cuerpo vistos desde el hueso padre. */
  private learn(t: Template, name: string) {
    const bone = this.bones.get(name); if (!bone) return; const k = t.names.indexOf(bone.parent?.name ?? ''); const inv = k < 0 ? new T.Quaternion() : new T.Quaternion().setFromRotationMatrix(new T.Matrix4().extractRotation(t.inverses[k]));
    this.rest.set(name, { bone, saved: bone.quaternion.clone(), axes: AXES.map(a => a.clone().applyQuaternion(inv)) });
  }
  /** Tiñe solo la ropa con el color de la armadura. */
  tint(hex: number) {
    for (const g of this.worn) if (!g.userData.tinted) { g.userData.tinted = (g.getAttribute('color').array as Float32Array).slice(); } const dye = new T.Color(hex); for (const g of [...this.worn, ...this.cloths.map(o => o.c.mesh.geometry)]) { const a = g.getAttribute('color'), m = g.getAttribute('cloth'), base = (g.userData.tinted ??= (a.array as Float32Array).slice()) as Float32Array; for (let i = 0; i < a.count; i++) if (m.getX(i)) a.setXYZ(i, base[i * 3] * dye.r, base[i * 3 + 1] * dye.g, base[i * 3 + 2] * dye.b); a.needsUpdate = true; }
    const a = this.own?.getAttribute('color'), m = this.own?.getAttribute('cloth'); if (!a || !m) return; const c = new T.Color(hex), base = this.plain ??= Float32Array.from(a.array);
    for (let i = 0; i < a.count; i++) { const k = m.getX(i); a.setXYZ(i, base[i * 3] * (k ? c.r : 1), base[i * 3 + 1] * (k ? c.g : 1), base[i * 3 + 2] * (k ? c.b : 1)); } a.needsUpdate = true;
  }
  private bend(name: string, axis: 0 | 1 | 2, angle: number) { const r = this.rest.get(name); if (r && angle) r.bone.quaternion.premultiply(Q.setFromAxisAngle(V.copy(r.axes[axis]), angle)); }
  /** Reposo y carrera de cada clase; quien no es el héroe usa los comunes. */
  stand(two = false) { this.play(two ? '2H_Melee_Idle' : this.who ? GAIT[this.who.cls].idle : 'Idle', { fade: 0.18 }); }
  move(heavy: boolean, k: number) { const g = GAIT[this.who?.cls ?? 'warrior']; this.play(heavy ? g.walk : g.run, { speed: heavy ? 1.5 : (0.75 + k * 0.4) * g.pace }); }
  private lung = Math.random() * 6; private effort = 0; private look = 0; private drift = { x: 0, y: 0, z: 0, vx: 0, vz: 0, lx: NaN, lz: 0, la: 0 };
  /** Respira siempre, a su ritmo; tras correr, más hondo y más deprisa hasta recuperar el aliento. */
  private breathe(dt: number) {
    const run = /^(Running|Walking)/.test(this.name), k = this.name.startsWith('Death') ? 0 : 1; this.effort += ((run ? 1 : 0) - this.effort) * Math.min(1, dt * (run ? 0.5 : 0.28)); this.lung += dt * (1.9 + this.effort * 3.2);
    const s = Math.sin(this.lung) * (0.022 + this.effort * 0.035) * k * (run ? 0.4 : 1); this.bend('chest', 0, -s); this.bend('head', 0, s * 0.8); if (this.who) { this.bend('upperarml', 2, s * 0.7); this.bend('upperarmr', 2, -s * 0.7); }
    // Quieto, la cabeza no se queda clavada.
    this.look += dt; if (!run && !this.busy) this.bend('head', 1, (Math.sin(this.look * 0.43 + this.lung * 0.01) + Math.sin(this.look * 0.91 + 1.3) * 0.5) * 0.1 * k);
  }
  /** Capa, falda y pelo van detrás del cuerpo con un muelle: al frenar o girar siguen un poco. */
  private trail(dt: number) {
    const d = this.drift, p = this.root.position, a = this.root.rotation.y; if (Number.isNaN(d.lx) || dt <= 0 || Math.hypot(p.x - d.lx, p.z - d.lz) > 2) { d.lx = p.x; d.lz = p.z; d.la = a; return; }
    const wx = (p.x - d.lx) / dt, wz = (p.z - d.lz) / dt, spin = Math.atan2(Math.sin(a - d.la), Math.cos(a - d.la)) / dt, c = Math.cos(a), s = Math.sin(a), most = (v: number, m: number) => Math.max(-m, Math.min(m, v)), tx = most(-(wx * c - wz * s) * 0.3 - spin * 0.12, 1.4), tz = most(-(wx * s + wz * c) * 0.3, 1.9), h = Math.min(dt, 0.033);
    d.vx += ((tx - d.x) * 95 - d.vx * 11) * h; d.vz += ((tz - d.z) * 95 - d.vz * 11) * h; d.x += d.vx * h; d.z += d.vz * h; d.lx = p.x; d.lz = p.z; d.la = a; (this.mat.userData.drag as { value: T.Vector3 }).value.set(d.x, Math.min(0.9, (Math.abs(d.x) + Math.abs(d.z)) * 0.3), Math.min(0.25, d.z));
  }
  private pose(dt: number) {
    const run = /^(Running|Walking)/.test(this.name), on = run || this.name.endsWith('Idle'); this.blend += ((on ? 1 : 0) - this.blend) * Math.min(1, dt * 12);
    const b = this.blend; if (b < 0.01) return; const h = this.who!, g = GAIT[h.cls], l = LIMB[h.sex], m = run ? 1 : 0, a = this.action!, w = a.time / a.getClip().duration * Math.PI * 2, s = Math.sin(w), hip = (l.sway[m] * s + (run ? 0 : l.tilt)) * b, arm = (g.arms[m] + l.arms) * b;
    this.bend('hips', 2, hip); this.bend('upperlegl', 2, -hip); this.bend('upperlegr', 2, -hip); this.bend('spine', 0, g.lean[m] * b); this.bend('spine', 2, -hip * 1.25); this.bend('chest', 1, l.twist[m] * s * b); this.bend('head', 0, (g.head - g.lean[m] * 0.6) * b); this.bend('upperarml', 2, arm); this.bend('upperarmr', 2, -arm);
  }
  /** Acabado de cada pieza según el objeto que se lleva: casco, botas y todo lo demás con la armadura. */
  finish(items: { armor: Fine; helm?: Fine; boots?: Fine }) { polish(this.mat, items.armor, 0); for (const k in this.skins) { const i = k === 'casco' ? items.helm : k === 'botas' ? items.boots : items.armor; if (i) polish(this.skins[k as Slot3D]!, i, 0.7, k === 'falda' || k === 'capa'); } }
  hold(slot: 'l' | 'r', name?: string, kit: Kit = 'armas', scale = 1, item?: Fine) {
    const b = this.bones.get('handslot' + slot)!; for (const c of [...b.children]) c.removeFromParent();
    if (name) { const m = prop(kit, name, scale); m.castShadow = true; m.layers.enable(SHINY); if (item) finished(m, item); b.add(m); }
  }
  get playing() { return this.name; }
  get busy() { return !!this.action && this.action.loop === T.LoopOnce && this.action.isRunning(); }
  /** `dur` ajusta la animación al tiempo exacto que manda el combate. */
  play(name: string, o: { once?: boolean; dur?: number; fade?: number; speed?: number; again?: boolean } = {}) {
    if (this.name === name && !o.again) { if (o.speed && this.action) this.action.timeScale = o.speed; return; }
    const clip = clips.get(name); if (!clip) return;
    const prev = this.action, a = this.mixer.clipAction(clip); a.reset(); a.setLoop(o.once ? T.LoopOnce : T.LoopRepeat, Infinity); a.clampWhenFinished = true;
    a.timeScale = o.dur ? clip.duration / o.dur : o.speed ?? 1; a.play(); if (prev && prev !== a) { a.enabled = true; prev.crossFadeTo(a, o.fade ?? 0.12, false); }
    this.action = a; this.name = name;
  }
  /** Cae como un cuerpo con peso, empujado hacia `dir`. */
  fall(dir: number, force: number, ground: Ground) { if (this.doll) return; this.name = 'Death_A'; this.action?.stop(); this.doll = new Doll(this.bones, this.root, dir, force, ground); }
  /** Se levanta: vuelve a mandar la animación. */
  rise() { if (!this.doll) return; this.doll = undefined; this.skeleton.pose(); for (const r of this.rest.values()) r.saved.copy(r.bone.quaternion); this.name = ''; this.stand(); }
  /** Retroceso del cuerpo al recibir un golpe que viaja hacia `dir`. Solo inclina: no mueve los pies. */
  jerk(dir: number, k: number) { const a = dir - this.root.rotation.y; this.kick.vx += Math.cos(a) * k * 9; this.kick.vz -= Math.sin(a) * k * 9; }
  private recoil(dt: number) { const k = this.kick, h = Math.min(dt, 0.033); if (Math.abs(k.x) + Math.abs(k.z) + Math.abs(k.vx) + Math.abs(k.vz) < 0.002) return; k.vx += (-k.x * 210 - k.vx * 17) * h; k.vz += (-k.z * 210 - k.vz * 17) * h; k.x = Math.max(-0.7, Math.min(0.7, k.x + k.vx * h)); k.z = Math.max(-0.7, Math.min(0.7, k.z + k.vz * h)); this.bend('spine', 0, k.x * 0.5); this.bend('chest', 0, k.x * 0.6); this.bend('head', 0, -k.x * 0.35); this.bend('spine', 2, k.z * 0.5); this.bend('chest', 2, k.z * 0.5); this.bend('head', 2, -k.z * 0.3); }
  private balls: Ball[] = ['chest', 'hips', 'head', 'upperlegl', 'upperlegr', 'lowerlegl', 'lowerlegr'].map(() => [new T.Vector3(), 0]);
  private drape(dt: number) {
    if (!this.cloths.length) return; this.root.updateMatrixWorld(true); const s = this.root.scale.x, b = this.balls; ([['chest', 0.03, 0.3], ['hips', 0.05, 0.3], ['head', 0.4, 0.4], ['upperlegl', 0, 0.17], ['upperlegr', 0, 0.17], ['lowerlegl', 0, 0.15], ['lowerlegr', 0, 0.15]] as const).forEach(([n, up, r], k) => { const q = this.bones.get(n)!; b[k][0].set(0, up, 0).applyMatrix4(q.matrixWorld); b[k][1] = r * s; });
    for (const o of this.cloths) o.c.step(dt, HOLD.multiplyMatrices(o.bone.matrixWorld, o.bind), this.root.matrixWorld, b, this.root.position.y, this.windy);
  }
  /** Cuánto le llega el viento: nada bajo techo. */
  windy = 0.3;
  /** El pie que acaba de tocar el suelo en este fotograma: 1 el izquierdo, −1 el derecho, 0 ninguno. */
  trod = 0; private phase = 0; private phased = '';
  private footfall() {
    const c = CONTACT[this.name], a = this.action; this.trod = 0; if (!c || !a) { this.phased = ''; return; } const now = a.time / a.getClip().duration, was = this.phased === this.name ? this.phase : now; this.phase = now; this.phased = this.name;
    const hit = (p: number) => now >= was ? p > was && p <= now : p > was || p <= now; if (now !== was) this.trod = hit(c[0]) ? 1 : hit(c[1]) ? -1 : 0;
  }
  update(dt: number) {
    if (this.doll) { this.doll.step(dt); this.drape(dt); this.flash = Math.max(0, this.flash - dt * 7); this.shine(); return; }
    // La mezcla solo escribe lo que cambia: antes hay que quitar la postura del fotograma anterior.
    for (const r of this.rest.values()) r.bone.quaternion.copy(r.saved); this.mixer.update(dt); this.footfall(); for (const r of this.rest.values()) r.saved.copy(r.bone.quaternion); if (this.who) this.pose(dt); this.breathe(dt); this.recoil(dt); this.trail(dt); this.drape(dt);
    this.flash = Math.max(0, this.flash - dt * 7); this.shine(); }
  /** Ojos que alumbran de verdad: por encima del blanco, y así el resplandor los recoge. */
  embers(k: number) { this.eyes?.color.multiplyScalar(k); }
  private shine() { this.mat.emissive.copy(this.glow).lerp(WHITE, this.flash * 0.8); for (const k in this.skins) this.skins[k as Slot3D]!.emissive.copy(this.mat.emissive); }
  dispose() { for (const g of this.worn) g.dispose(); for (const o of this.cloths) o.c.dispose(); for (const k in this.skins) this.skins[k as Slot3D]!.dispose(); this.own?.dispose(); this.mixer.stopAllAction(); this.skeleton.dispose(); this.mat.dispose(); this.eyes?.dispose(); this.root.removeFromParent(); }
}
const WHITE = new T.Color(1, 1, 1), HOLD = new T.Matrix4();
