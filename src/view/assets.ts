import * as T from 'three';
import { CLOTHS, HAIRS, SKINS, type Hero } from '../core/hero';
import { GLTFLoader, type GLTF } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export type Kit = 'mazmorra' | 'aldea' | 'armas';
export type CharId = 'Knight' | 'Barbarian' | 'Mage' | 'Rogue' | 'Rogue_Hooded' | 'Skeleton_Minion' | 'Skeleton_Warrior' | 'Skeleton_Rogue' | 'Skeleton_Mage';
/** Descargas por orden: lo justo para el título, los trajes y peinados, la aldea y el resto de enemigos. */
export const PACKS = { core: ['animaciones', 'mazmorra', 'armas', 'Knight', 'Skeleton_Minion'], heroes: ['Barbarian', 'Mage', 'Rogue'], village: ['aldea', 'Barbarian', 'Mage', 'Rogue', 'Rogue_Hooded'], foes: ['Skeleton_Warrior', 'Skeleton_Rogue', 'Skeleton_Mage'] };
/** Accesorios que ya vienen puestos y no queremos: las armas se eligen según el equipo. */
const HIDE = /Sword|Shield|Axe|Knife|Crossbow|Throwable|Wand|Staff|Spellbook|Mug|Blade|Quiver|Arrow/i;

interface Template { rig: T.Object3D; names: string[]; inverses: T.Matrix4[]; body: T.BufferGeometry; parts: Map<string, T.BufferGeometry>; dyed?: boolean; eyes?: T.BufferGeometry; map: T.Texture | null }
const templates = new Map<CharId, Template>(), kits = new Map<Kit, GLTF>(), pieces = new Map<string, { geo: T.BufferGeometry; mat: T.MeshLambertMaterial }>();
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
  let g: GLTF; for (let k = 0; ; k++) try { g = await loader.loadAsync(`./modelos/${f}.glb`); break; } catch (e) { if (k === 2) { jobs.delete(f); throw e; } await new Promise(r => setTimeout(r, 700 * (k + 1))); }
  if (f === 'animaciones') g.animations.forEach(c => clips.set(c.name, c)); else if (f === 'mazmorra' || f === 'aldea' || f === 'armas') { g.scene.updateMatrixWorld(true); kits.set(f, g); } else templates.set(f as CharId, prepare(g));
}
export async function need(pack: keyof typeof PACKS, progress?: (k: number) => void) {
  let done = 0; const all = PACKS[pack];
  await Promise.all(all.map(f => { let j = jobs.get(f); if (!j) jobs.set(f, j = load(f)); return j.then(() => progress?.(++done / all.length)); }));
}
export const loaded = (c: CharId) => templates.has(c);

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
  const names = sk.bones.map(b => b.name), inverses = sk.boneInverses.map(m => m.clone());
  for (const m of [...skinned, ...extra]) m.removeFromParent();
  const drop: T.Object3D[] = []; g.scene.traverse(o => { if ((o as T.Mesh).isMesh) drop.push(o); }); drop.forEach(o => o.removeFromParent());
  return { rig: g.scene, names, inverses, body: mergeGeometries(body), parts, eyes, map };
}

// ---------- Héroe a medida ----------
const BODY: Record<Hero['cls'], CharId> = { warrior: 'Knight', mage: 'Mage', hunter: 'Rogue' };
const HEAD: Record<Hero['sex'], [CharId, CharId]> = { m: ['Knight', 'Barbarian'], f: ['Rogue', 'Mage'] };
const pixels = new Map<CharId, Uint8ClampedArray>(), PX = 256;
function pixel(id: CharId, u: number, v: number, out: T.Color) {
  let d = pixels.get(id);
  if (!d) { const c = document.createElement('canvas'); c.width = c.height = PX; const x = c.getContext('2d', { willReadFrequently: true })!; x.drawImage(templates.get(id)!.map!.image as CanvasImageSource, 0, 0, PX, PX); pixels.set(id, d = x.getImageData(0, 0, PX, PX).data); }
  const k = (Math.min(PX - 1, Math.max(0, Math.floor(v * PX))) * PX + Math.min(PX - 1, Math.max(0, Math.floor(u * PX)))) * 4;
  return out.setRGB(d[k] / 255, d[k + 1] / 255, d[k + 2] / 255, T.SRGBColorSpace);
}
/** Gorro con pluma del cazador, hecho por código: las figuras no traen uno. */
function cap(t: Template, cloth: string) {
  const bone = t.names.indexOf('head'), bits: [T.BufferGeometry, T.Color][] = [], main = new T.Color(cloth), dark = main.clone().multiplyScalar(0.6);
  const top = new T.CylinderGeometry(0.16, 0.6, 0.5, 9).toNonIndexed(), p = top.getAttribute('position'); for (let i = 0; i < p.count; i++) { const k = (p.getY(i) + 0.25) / 0.5; p.setZ(i, p.getZ(i) * 1.1 - k * 0.2); } bits.push([top.translate(0, 1.13, -0.06), main]);
  bits.push([new T.CylinderGeometry(0.62, 0.72, 0.13, 9).toNonIndexed().scale(1, 1, 1.14).translate(0, 0.86, -0.02), dark]);
  bits.push([new T.ConeGeometry(0.09, 0.75, 4).toNonIndexed().scale(1, 1, 0.35).rotateX(-0.75).rotateZ(-0.25).translate(0.52, 1.25, -0.28), new T.Color(0xf4e6c0)]);
  const out = bits.map(([g, c]) => { const n = g.getAttribute('position').count, col = new Float32Array(n * 3), si = new Uint16Array(n * 4), sw = new Float32Array(n * 4); g.computeVertexNormals(); for (let i = 0; i < n; i++) { c.toArray(col, i * 3); si[i * 4] = bone; sw[i * 4] = 1; } g.deleteAttribute('uv'); g.applyMatrix4(t.inverses[bone].clone().invert()); g.setAttribute('color', new T.BufferAttribute(col, 3)); g.setAttribute('skinIndex', new T.BufferAttribute(si, 4)); g.setAttribute('skinWeight', new T.BufferAttribute(sw, 4)); g.setIndex([...Array(n).keys()]); return g; });
  return mergeGeometries(out);
}
/** Pieza hecha por código sobre el cuerpo en reposo; `weigh` dice qué huesos la mueven. */
function rigged(t: Template, src: T.BufferGeometry, color: T.Color, weigh: (x: number, y: number) => [string, number][]) {
  const g = src.index ? src.toNonIndexed() : src, p = g.getAttribute('position'), n = p.count, col = new Float32Array(n * 3), si = new Uint16Array(n * 4), sw = new Float32Array(n * 4); g.computeVertexNormals(); g.deleteAttribute('uv');
  for (let i = 0; i < n; i++) { color.toArray(col, i * 3); weigh(p.getX(i), p.getY(i)).forEach(([b, w], k) => { si[i * 4 + k] = Math.max(0, t.names.indexOf(b)); sw[i * 4 + k] = w; }); }
  g.setAttribute('color', new T.BufferAttribute(col, 3)); g.setAttribute('skinIndex', new T.BufferAttribute(si, 4)); g.setAttribute('skinWeight', new T.BufferAttribute(sw, 4)); g.setIndex([...Array(n).keys()]); return g;
}
/** Lo que distingue a cada clase y sexo de lejos: hombreras, túnica, aljaba o faldón. */
function extras(t: Template, h: Hero) {
  const out: T.BufferGeometry[] = [], f = h.sex === 'f', cloth = new T.Color(CLOTHS[h.cloth]), dark = cloth.clone().multiplyScalar(0.55), steel = new T.Color(0x8d97ab), gold = new T.Color(0xd9a640), wood = new T.Color(0x6b4326);
  const add = (g: T.BufferGeometry, c: T.Color, w: (x: number, y: number) => [string, number][]) => out.push(rigged(t, g, c, w));
  // Por detrás los faldones cortos quedan bajo la capa. La falda sigue a cada pierna según el lado y la altura: se abre al correr sin partirse.
  const skirt = (top: number, low: number, r0: number, r1: number) => { const fall = (x: number, y: number): [string, number][] => { const k = 0.75 * Math.min(1, Math.max(0, (top - y) / (top - low))), l = Math.min(1, Math.max(0, 0.5 + x * 1.6)); return [['hips', 1 - k], ['upperlegl', k * l], ['upperlegr', k * (1 - l)]]; }; const h1 = top - low, tuck = (g: T.BufferGeometry) => { const p = g.getAttribute('position'); for (let i = 0; i < p.count; i++) p.setZ(i, Math.max(p.getZ(i), h.cls === 'mage' ? -9 : -0.3)); return g; }; add(tuck(new T.CylinderGeometry(r0, r1, h1, 12, 3, true).translate(0, low + h1 / 2, 0)), cloth, fall); add(tuck(new T.CylinderGeometry(r1 + 0.005, r1 + 0.03, 0.07, 12, 1, true).translate(0, low, 0)), h.cls === 'mage' ? gold : dark, fall); };
  if (h.cls === 'warrior') {
    const s = f ? 0.95 : 1.4; for (const [side, x] of [['l', 1], ['r', -1]] as const) { const on = (): [string, number][] => [[`upperarm${side}`, 1]]; add(new T.SphereGeometry(0.21 * s, 9, 4, 0, 6.283, 0, 1.65).scale(1.15, 1, 1.15).rotateZ(-x * 0.35).translate(x * (f ? 0.33 : 0.37), 1.17, 0), steel, on); add(new T.CylinderGeometry(0.235 * s, 0.25 * s, 0.05, 9).rotateZ(-x * 0.35).translate(x * (f ? 0.33 : 0.37), 1.15, 0), gold, on); }
    if (f) skirt(0.62, 0.36, 0.38, 0.52);
  } else if (h.cls === 'mage') { if (f) skirt(0.74, 0.1, 0.34, 0.6); else { skirt(0.72, 0.24, 0.41, 0.47); add(new T.CylinderGeometry(0.4, 0.3, 0.16, 10, 1, true).translate(0, 1.24, 0), gold, () => [['chest', 1]]); } }
  else {
    const back = (g: T.BufferGeometry) => g.rotateZ(f ? -0.5 : 0.5).translate(f ? -0.1 : 0.1, 1.02, -0.5), on = (): [string, number][] => [['chest', 1]]; add(back(new T.CylinderGeometry(0.13, 0.1, 0.62, 8)), wood, on); add(back(new T.CylinderGeometry(0.14, 0.14, 0.06, 8).translate(0, 0.28, 0)), gold, on);
    for (const [x, z] of [[-0.05, 0.04], [0.06, 0.02], [0, -0.06]]) { add(back(new T.CylinderGeometry(0.014, 0.014, 0.3, 4).translate(x, 0.42, z)), wood, on); add(back(new T.BoxGeometry(0.09, 0.13, 0.02).translate(x, 0.55, z)), new T.Color(0xf4e6c0), on); }
    if (f) skirt(0.6, 0.4, 0.36, 0.48);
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
/** Marca qué es ropa: el color de la armadura no debe teñir piel ni pelo. */
const cloths = (g: T.BufferGeometry, is: (i: number) => boolean) => { g.setAttribute('cloth', new T.BufferAttribute(Float32Array.from({ length: g.getAttribute('position').count }, (_, i) => is(i) ? 1 : 0), 1)); return g; };
const lum = (c: T.Color) => c.r * 0.3 + c.g * 0.59 + c.b * 0.11;
/**
 * Los trajes comparten esqueleto y cuadrícula de color: se toma cuerpo de una clase, cabeza de un peinado,
 * y se tiñen piel, pelo y ropa conservando las sombras originales. Todo queda en una sola malla.
 */
function heroTemplate(h: Hero): Template {
  const id = BODY[h.cls], base = templates.get(id)!, headId = HEAD[h.sex][h.style], c = new T.Color(), geos: T.BufferGeometry[] = [];
  const add = (from: CharId, name: string) => {
    const src = templates.get(from)!, g0 = src.parts.get(name); if (!g0) return; const g = g0.clone(), uv = g.getAttribute('uv'), pos = g.getAttribute('position') as T.BufferAttribute, si = g.getAttribute('skinIndex') as T.BufferAttribute, col = new Float32Array(pos.count * 3), skin = new Set<number>();
    const map = src.names.map(n => Math.max(0, base.names.indexOf(n))), head = name === 'Head', wide = from === 'Knight' ? 2 : 4, cape = name === 'Cape' && from === 'Mage';
    for (let i = 0; i < pos.count; i++) {
      const u = uv.getX(i), v = uv.getY(i), cx = Math.floor(u * 16), cy = Math.floor(v * 8); pixel(from, u, v, c);
      const dye = (hex: string, ref: number) => { const k = lum(c) / ref; c.set(hex).multiplyScalar(Math.min(1.35, k)); };
      if (cx < 2 && cy < 2) { skin.add(i); dye(SKINS[h.skin], 0.57); } else if (head && cx < 4 && cy < 2) dye(HAIRS[h.hair], { Knight: 0.47, Barbarian: 0.24, Mage: 0.014, Rogue: 0.13 }[from as 'Knight'] ?? 0.2);
      else if (cy > 1 && cy < 4 && (cx < wide || cape)) dye(CLOTHS[h.cloth], { Knight: 0.14, Mage: cape ? 0.13 : 0.08, Rogue: 0.13 }[from as 'Knight'] ?? 0.15);
      c.toArray(col, i * 3); for (let k = 0; k < 4; k++) si.setComponent(i, k, map[si.getComponent(i, k)]);
    }
    resize(h, name, pos);
    g.deleteAttribute('uv'); g.setAttribute('color', new T.BufferAttribute(col, 3)); geos.push(cloths(g, i => !head && !skin.has(i)));
  };
  for (const n of ['Body', 'ArmLeft', 'ArmRight', 'LegLeft', 'LegRight', 'Cape']) add(id, n);
  add(headId, 'Head'); if (h.hat && h.cls !== 'hunter') add(id, h.cls === 'mage' ? 'Hat' : 'Helmet');
  if (h.hat && h.cls === 'hunter') geos.push(cloths(cap(base, CLOTHS[h.cloth]), () => true));
  geos.push(...extras(base, h).map(g => cloths(g, () => true)));
  return { ...base, body: mergeGeometries(geos), dyed: true, eyes: undefined, map: null };
}

export function piece(kit: Kit, name: string) {
  const key = kit + name, hit = pieces.get(key); if (hit) return hit;
  const root = kits.get(kit)!.scene.children.flatMap(c => [c, ...c.children]).find(o => realName(o) === '#' + name);
  if (!root) throw new Error('Falta la pieza ' + name);
  const inv = root.matrixWorld.clone().invert(), geos: T.BufferGeometry[] = []; let map: T.Texture | null = null;
  root.traverse(o => { const m = o as T.Mesh; if (!m.isMesh) return; const p = plain(m.geometry, ['position', 'normal', 'uv']); p.applyMatrix4(inv.clone().multiply(m.matrixWorld)); geos.push(p); map = (m.material as T.MeshStandardMaterial).map; });
  const made = { geo: geos.length > 1 ? mergeGeometries(geos) : geos[0], mat: material(map) }; pieces.set(key, made); return made;
}
const mats = new Map<T.Texture | null, T.MeshLambertMaterial>();
function material(map: T.Texture | null) { let m = mats.get(map); if (!m) { m = new T.MeshLambertMaterial({ map, vertexColors: true }); mats.set(map, m); } return m; }
const white = (g: T.BufferGeometry, c: T.Color) => { const n = g.getAttribute('position').count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) c.toArray(a, i * 3); g.setAttribute('color', new T.BufferAttribute(a, 3)); return g; };
export function prop(kit: Kit, name: string, scale = 1) { const p = piece(kit, name), g = p.geo.getAttribute('color') ? p.geo : white(p.geo, new T.Color(1, 1, 1)); const m = new T.Mesh(g, p.mat); m.scale.setScalar(scale); return m; }

/** Junta todo el decorado quieto en una malla por textura. */
export class Batch {
  private parts = new Map<T.Material, T.BufferGeometry[]>();
  add(kit: Kit, name: string, x: number, z: number, o: { y?: number; rot?: number; s?: number; sx?: number; sy?: number; tint?: number } = {}) {
    const p = piece(kit, name), g = p.geo.clone(), s = o.s ?? 1;
    g.applyMatrix4(new T.Matrix4().compose(new T.Vector3(x, o.y ?? 0, z), new T.Quaternion().setFromAxisAngle(new T.Vector3(0, 1, 0), o.rot ?? 0), new T.Vector3(s * (o.sx ?? 1), s * (o.sy ?? 1), s)));
    white(g, new T.Color(o.tint ?? 0xffffff)); const l = this.parts.get(p.mat) ?? []; l.push(g); this.parts.set(p.mat, l); return this;
  }
  build() { const g = new T.Group(); for (const [mat, l] of this.parts) { const m = new T.Mesh(mergeGeometries(l), mat); m.receiveShadow = true; m.castShadow = true; m.userData.own = true; g.add(m); l.forEach(x => x.dispose()); } return g; }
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

export class Actor {
  readonly root = new T.Group();
  readonly mat: T.MeshLambertMaterial;
  readonly bones = new Map<string, T.Bone>();
  private mixer: T.AnimationMixer;
  private action?: T.AnimationAction;
  private name = '';
  private skeleton: T.Skeleton;
  private eyes?: T.MeshBasicMaterial;
  flash = 0; glow = new T.Color(0);
  private own?: T.BufferGeometry;
  private plain?: Float32Array; private who?: Hero; private blend = 1; private rest = new Map<string, { bone: T.Bone; saved: T.Quaternion; axes: T.Vector3[] }>();
  constructor(id: CharId | Hero, o: { tint?: number; scale?: number; eyes?: number } = {}) {
    const t = typeof id === 'string' ? templates.get(id)! : heroTemplate(id), rig = t.rig.clone(true); rig.traverse(b => this.bones.set(b.name, b as T.Bone));
    this.skeleton = new T.Skeleton(t.names.map(n => this.bones.get(n)!), t.inverses);
    this.mat = new T.MeshLambertMaterial({ map: t.map, color: o.tint ?? 0xffffff, vertexColors: !!t.dyed }); if (t.dyed) this.own = t.body;
    const add = (g: T.BufferGeometry, m: T.Material) => { const s = new T.SkinnedMesh(g, m); s.bind(this.skeleton, new T.Matrix4()); s.frustumCulled = false; s.castShadow = true; rig.add(s); };
    add(t.body, this.mat);
    if (t.eyes) add(t.eyes, this.eyes = new T.MeshBasicMaterial({ color: o.eyes ?? 0x7ff0ff }));
    this.root.add(rig); this.root.scale.setScalar((o.scale ?? 1) * 0.92); this.mixer = new T.AnimationMixer(rig); if (typeof id !== 'string') { this.who = id; for (const n of ['hips', 'spine', 'chest', 'head', 'upperarml', 'upperarmr', 'upperlegl', 'upperlegr']) this.learn(t, n); } this.stand();
  }
  /** Guarda hacia dónde apuntan los ejes del cuerpo vistos desde el hueso padre. */
  private learn(t: Template, name: string) {
    const bone = this.bones.get(name); if (!bone) return; const k = t.names.indexOf(bone.parent?.name ?? ''); const inv = k < 0 ? new T.Quaternion() : new T.Quaternion().setFromRotationMatrix(new T.Matrix4().extractRotation(t.inverses[k]));
    this.rest.set(name, { bone, saved: bone.quaternion.clone(), axes: AXES.map(a => a.clone().applyQuaternion(inv)) });
  }
  /** Tiñe solo la ropa con el color de la armadura. */
  tint(hex: number) {
    const a = this.own?.getAttribute('color'), m = this.own?.getAttribute('cloth'); if (!a || !m) return; const c = new T.Color(hex), base = this.plain ??= Float32Array.from(a.array);
    for (let i = 0; i < a.count; i++) { const k = m.getX(i); a.setXYZ(i, base[i * 3] * (k ? c.r : 1), base[i * 3 + 1] * (k ? c.g : 1), base[i * 3 + 2] * (k ? c.b : 1)); } a.needsUpdate = true;
  }
  private bend(name: string, axis: 0 | 1 | 2, angle: number) { const r = this.rest.get(name); if (r && angle) r.bone.quaternion.premultiply(Q.setFromAxisAngle(V.copy(r.axes[axis]), angle)); }
  /** Reposo y carrera de cada clase; quien no es el héroe usa los comunes. */
  stand(two = false) { this.play(two ? '2H_Melee_Idle' : this.who ? GAIT[this.who.cls].idle : 'Idle', { fade: 0.18 }); }
  move(heavy: boolean, k: number) { const g = GAIT[this.who?.cls ?? 'warrior']; this.play(heavy ? g.walk : g.run, { speed: heavy ? 1.5 : (0.75 + k * 0.4) * g.pace }); }
  private pose(dt: number) {
    const run = /^(Running|Walking)/.test(this.name), on = run || this.name.endsWith('Idle'); this.blend += ((on ? 1 : 0) - this.blend) * Math.min(1, dt * 12);
    for (const r of this.rest.values()) r.saved.copy(r.bone.quaternion);
    const b = this.blend; if (b < 0.01) return; const h = this.who!, g = GAIT[h.cls], l = LIMB[h.sex], m = run ? 1 : 0, a = this.action!, w = a.time / a.getClip().duration * Math.PI * 2, s = Math.sin(w), hip = (l.sway[m] * s + (run ? 0 : l.tilt)) * b, arm = (g.arms[m] + l.arms) * b;
    this.bend('hips', 2, hip); this.bend('upperlegl', 2, -hip); this.bend('upperlegr', 2, -hip); this.bend('spine', 0, g.lean[m] * b); this.bend('spine', 2, -hip * 1.25); this.bend('chest', 1, l.twist[m] * s * b); this.bend('head', 0, (g.head - g.lean[m] * 0.6) * b); this.bend('upperarml', 2, arm); this.bend('upperarmr', 2, -arm);
  }
  hold(slot: 'l' | 'r', name?: string, kit: Kit = 'armas', scale = 1) {
    const b = this.bones.get('handslot' + slot)!; for (const c of [...b.children]) c.removeFromParent();
    if (name) { const m = prop(kit, name, scale); m.castShadow = true; b.add(m); }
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
  update(dt: number) {
    // La mezcla solo escribe lo que cambia: antes hay que quitar la postura del fotograma anterior.
    for (const r of this.rest.values()) r.bone.quaternion.copy(r.saved); this.mixer.update(dt); if (this.who) this.pose(dt);
    this.flash = Math.max(0, this.flash - dt * 7); this.mat.emissive.copy(this.glow).lerp(WHITE, this.flash * 0.8); }
  dispose() { this.own?.dispose(); this.mixer.stopAllAction(); this.skeleton.dispose(); this.mat.dispose(); this.eyes?.dispose(); this.root.removeFromParent(); }
}
const WHITE = new T.Color(1, 1, 1);
