import * as T from 'three';
import { GLTFLoader, type GLTF } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export type Kit = 'mazmorra' | 'aldea' | 'armas';
export type CharId = 'Knight' | 'Barbarian' | 'Mage' | 'Rogue' | 'Rogue_Hooded' | 'Skeleton_Minion' | 'Skeleton_Warrior' | 'Skeleton_Rogue' | 'Skeleton_Mage';
/** Tres descargas: lo justo para empezar a pelear, la aldea y el resto de enemigos. */
export const PACKS = { core: ['animaciones', 'mazmorra', 'armas', 'Knight', 'Skeleton_Minion'], village: ['aldea', 'Barbarian', 'Mage', 'Rogue', 'Rogue_Hooded'], foes: ['Skeleton_Warrior', 'Skeleton_Rogue', 'Skeleton_Mage'] };
/** Accesorios que ya vienen puestos y no queremos: las armas se eligen según el equipo. */
const HIDE = /Sword|Shield|Axe|Knife|Crossbow|Throwable|Wand|Staff|Spellbook|Mug|Blade|Quiver|Arrow/i;

interface Template { rig: T.Object3D; names: string[]; inverses: T.Matrix4[]; body: T.BufferGeometry; eyes?: T.BufferGeometry; map: T.Texture | null }
const templates = new Map<CharId, Template>(), kits = new Map<Kit, GLTF>(), pieces = new Map<string, { geo: T.BufferGeometry; mat: T.MeshLambertMaterial }>();
export const clips = new Map<string, T.AnimationClip>();
const realName = (o: T.Object3D) => (o.userData.name as string) ?? o.name;

/** Los modelos vienen comprimidos; aquí se pasan a números normales para poder fusionarlos. */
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
  const sk = skinned[0].skeleton, keys = ['position', 'normal', 'uv', 'skinIndex', 'skinWeight'], body: T.BufferGeometry[] = []; let eyes: T.BufferGeometry | undefined;
  for (const m of skinned) { const p = plain(m.geometry, keys); if (/Eyes/.test(realName(m)) || (m.material as T.Material).name === 'Glow') eyes = p; else body.push(p); }
  for (const m of extra) {
    let bone = m.parent; while (bone && !sk.bones.includes(bone as T.Bone)) bone = bone.parent;
    if (!bone) continue;
    const i = sk.bones.indexOf(bone as T.Bone), p = plain(m.geometry, ['position', 'normal', 'uv']); m.updateMatrix();
    p.applyMatrix4(sk.boneInverses[i].clone().invert().multiply(m.matrix));
    const n = p.getAttribute('position').count, si = new Uint16Array(n * 4), sw = new Float32Array(n * 4);
    for (let k = 0; k < n; k++) { si[k * 4] = i; sw[k * 4] = 1; }
    p.setAttribute('skinIndex', new T.BufferAttribute(si, 4)); p.setAttribute('skinWeight', new T.BufferAttribute(sw, 4)); body.push(p);
  }
  const map = (skinned.find(m => (m.material as T.MeshStandardMaterial).map)!.material as T.MeshStandardMaterial).map;
  const names = sk.bones.map(b => b.name), inverses = sk.boneInverses.map(m => m.clone());
  for (const m of [...skinned, ...extra]) m.removeFromParent();
  const drop: T.Object3D[] = []; g.scene.traverse(o => { if ((o as T.Mesh).isMesh) drop.push(o); }); drop.forEach(o => o.removeFromParent());
  return { rig: g.scene, names, inverses, body: mergeGeometries(body), eyes, map };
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
  constructor(id: CharId, o: { tint?: number; scale?: number; eyes?: number } = {}) {
    const t = templates.get(id)!, rig = t.rig.clone(true); rig.traverse(b => this.bones.set(b.name, b as T.Bone));
    this.skeleton = new T.Skeleton(t.names.map(n => this.bones.get(n)!), t.inverses);
    this.mat = new T.MeshLambertMaterial({ map: t.map, color: o.tint ?? 0xffffff });
    const add = (g: T.BufferGeometry, m: T.Material) => { const s = new T.SkinnedMesh(g, m); s.bind(this.skeleton, new T.Matrix4()); s.frustumCulled = false; s.castShadow = true; rig.add(s); };
    add(t.body, this.mat);
    if (t.eyes) add(t.eyes, this.eyes = new T.MeshBasicMaterial({ color: o.eyes ?? 0x7ff0ff }));
    this.root.add(rig); this.root.scale.setScalar((o.scale ?? 1) * 0.92); this.mixer = new T.AnimationMixer(rig); this.play('Idle');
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
  update(dt: number) { this.mixer.update(dt); this.flash = Math.max(0, this.flash - dt * 7); this.mat.emissive.copy(this.glow).lerp(WHITE, this.flash * 0.8); }
  dispose() { this.mixer.stopAllAction(); this.skeleton.dispose(); this.mat.dispose(); this.eyes?.dispose(); this.root.removeFromParent(); }
}
const WHITE = new T.Color(1, 1, 1);
