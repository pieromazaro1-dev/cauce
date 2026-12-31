import * as T from 'three';
import type { EnemyKind, Trait } from '../core/data';
import { Actor, prop, type CharId } from './assets';
import { Beast, isWild, type Figure } from './beast';
import { HUE } from './brillo';
import { layer } from './capas';
import { glow } from './fx';
import { KIND, surface } from './surface';

/** Piezas propias, hechas con código, que dan a cada enemigo su silueta. Se comparten: nunca se liberan. */
const paints = new Map<number, T.Material>(), paint = (color: number, kind: number = KIND.cloth) => { let m = paints.get(color); if (!m) paints.set(color, m = surface({ color, kind, flat: true, both: true, tint: false, body: true })); return m; };
const BRONZE = paint(0xc98a3c, KIND.metal), DARK = paint(0x3a3140, KIND.leather), WOOD = paint(0x7a4f30, 2.2), IRON = paint(0x8d97a6, KIND.metal), STONE = paint(0x8b8794, KIND.stone), BONE = paint(0xf2ead6, KIND.plain);
const bellGeo = new T.LatheGeometry([[0.02, 1], [0.24, 0.98], [0.34, 0.84], [0.4, 0.5], [0.5, 0.2], [0.68, 0], [0.62, 0]].map(([x, y]) => new T.Vector2(x, y)), 14);
const BELL_MAT = BRONZE;
const mesh = (g: T.BufferGeometry, m: T.Material, x = 0, y = 0, z = 0) => { const o = new T.Mesh(g, m); o.position.set(x, y, z); o.castShadow = true; return o; };
export function bell(s: number) { const g = new T.Group(); g.add(mesh(bellGeo, BELL_MAT), mesh(ball, DARK, 0, 0.02), mesh(loop, BRONZE, 0, 1.05)); g.scale.setScalar(s); return g; }
const ball = new T.IcosahedronGeometry(0.16, 1), loop = new T.TorusGeometry(0.12, 0.045, 5, 10), hat = new T.ConeGeometry(0.62, 0.5, 9), brim = new T.CylinderGeometry(0.86, 0.9, 0.07, 12), shaft = new T.CylinderGeometry(0.045, 0.045, 1.5, 6), blade = new T.BoxGeometry(0.42, 0.5, 0.06), rock = new T.DodecahedronGeometry(0.42, 0), tooth = new T.ConeGeometry(0.07, 0.2, 4), hood = new T.ConeGeometry(0.66, 0.95, 7), club = new T.CylinderGeometry(0.34, 0.16, 1.5, 7), tabard = new T.BoxGeometry(0.46, 0.8, 0.04), cape = new T.CylinderGeometry(0.42, 0.85, 1.7, 7, 1, true, 1.571, 3.1416), auraGeo = new T.RingGeometry(0.965, 1, 48).rotateX(-Math.PI / 2);

type Base = [CharId, string | undefined, string | undefined, number, { tint?: number; eyes?: number }?];
const LOOK: Partial<Record<EnemyKind, Base>> = {
  minion: ['Skeleton_Minion', 'Skeleton_Blade', undefined, 0.95], guard: ['Skeleton_Warrior', 'Skeleton_Axe', 'Skeleton_Shield_Large_A', 1.08], stalker: ['Skeleton_Rogue', 'dagger', 'dagger', 0.95], mage: ['Skeleton_Mage', 'Skeleton_Staff', undefined, 1],
  archer: ['Skeleton_Rogue', 'crossbow_2handed', undefined, 1, { tint: 0x9fd88a, eyes: 0xd8ff70 }], ringer: ['Skeleton_Minion', undefined, undefined, 1, { tint: 0xffd98a, eyes: 0xffc040 }], digger: ['Skeleton_Minion', undefined, undefined, 1.06, { tint: 0xb89a80, eyes: 0xb070ff }],
  mimic: ['Skeleton_Minion', undefined, undefined, 1.15, { tint: 0xd8b8a0, eyes: 0xff5030 }], colossus: ['Skeleton_Warrior', undefined, undefined, 1.62, { tint: 0xa9a6bc, eyes: 0xff9040 }], bell: ['Skeleton_Mage', undefined, undefined, 1.9, { tint: 0x8fd8d0, eyes: 0xffd060 }],
  miner: ['Skeleton_Minion', '~pick', undefined, 1.02, { tint: 0xe0bf98, eyes: 0xffb040 }], drowned: ['Skeleton_Rogue', undefined, undefined, 1, { tint: 0x7fc8b4, eyes: 0x50ffd8 }], snuffer: ['Skeleton_Mage', 'Skeleton_Staff', '~lantern', 1, { tint: 0x8f98bc, eyes: 0xa8ccff }], foreman: ['Skeleton_Warrior', '~pick', undefined, 1.95, { tint: 0xd0a880, eyes: 0xffa030 }],
  halberdier: ['Skeleton_Warrior', '~halberd', undefined, 1.14, { tint: 0xc4b0e8, eyes: 0xffd060 }], herald: ['Skeleton_Mage', '~horn', undefined, 1.04, { tint: 0xffdf9a, eyes: 0xffe080 }], thief: ['Skeleton_Rogue', 'dagger', undefined, 0.96, { tint: 0x8d84a8, eyes: 0xff80d0 }], king: ['Skeleton_Warrior', '~scepter', undefined, 2.1, { tint: 0xe6d8f4, eyes: 0xc080ff }],
};
/** Ojos de los élites, con el color de su rasgo: rayo, sagrado, fuego, hielo y sombra. */
export const EYES: Record<Trait, number> = { swift: HUE.bolt, armored: HUE.holy, explosive: HUE.fire, frost: HUE.ice, twin: HUE.dark };
export const TRAIT_GLOW: Record<Trait, number> = { swift: 0x1f6fff, armored: 0x8a6a20, explosive: 0xc02a10, frost: 0x20a8c8, twin: 0x9030c0 };

export function treasurer() { const a = new Actor('Skeleton_Warrior', { tint: 0xffcf60, eyes: 0xff5030, scale: 1.95 }); a.hold('r', 'axe_2handed', 'armas', 1.1); for (const [bone, x, y, z, s] of [['chest', 0.55, 0.55, 0, 0.42], ['chest', -0.55, 0.55, 0, 0.42], ['chest', 0, 0.2, -0.5, 0.8]] as const) { const c = prop('mazmorra', s > 0.5 ? 'coin_stack_large' : 'coin_stack_medium', s); c.position.set(x, y, z); a.bones.get(bone)!.add(c); } return a; }

export function foeActor(kind: Exclude<EnemyKind, 'debt'>, elite?: Trait, small = false): Figure {
  if (isWild(kind)) { const b = new Beast(kind, elite, small, elite && layer('glow') ? EYES[elite] : undefined); if (elite) b.glow.set(TRAIT_GLOW[elite]).multiplyScalar(0.55); else if (small) b.glow.set(0x4a1f70); return b; }
  if (kind === 'boss') return treasurer();
  const [id, r, l, s, o] = LOOK[kind]!, a = new Actor(id, { scale: s * (elite ? 1.3 : small ? 0.8 : 1), eyes: elite ? layer('glow') ? EYES[elite] : 0xff5030 : o?.eyes ?? 0x7ff0ff, tint: o?.tint });
  a.hold('r', r); a.hold('l', l);
  const on = (bone: string, ...m: T.Object3D[]) => a.bones.get(bone)!.add(...m);
  if (kind === 'archer') { const q = prop('armas', 'quiver', 1.1); q.position.set(0.1, 0.35, -0.38); q.rotation.z = 0.5; on('chest', q); const h = mesh(hood, paint(0x3f6b3a), 0, 0.72, -0.08); h.rotation.x = -0.28; on('head', h); }
  if (kind === 'ringer') { const b = bell(0.72); b.position.set(0, -0.62, 0); on('handslotr', b); const t = bell(0.62); t.position.y = 0.86; on('head', t); const g = new T.Mesh(auraGeo, new T.MeshBasicMaterial({ color: 0xffd060, transparent: true, opacity: 0.55, depthWrite: false, fog: false })); g.name = 'aura'; g.position.y = 0.09; g.scale.setScalar(5.5 / a.root.scale.x); a.root.add(g); }
  if (kind === 'digger') { const g = new T.Group(); g.add(mesh(shaft, WOOD), mesh(blade, IRON, 0, 0.95)); g.position.y = 0.3; on('handslotr', g); on('head', mesh(brim, DARK, 0, 0.62), mesh(hat, DARK, 0, 0.88)); const w = glow(0xb070ff, 1.1, 0.5); w.position.set(0, 0.1, 0); on('handslotl', w); }
  if (kind === 'mimic') { const c = prop('mazmorra', 'chest', 1.05); c.position.set(0, -0.35, 0.05); on('chest', c); for (let k = 0; k < 6; k++) { const up = mesh(tooth, BONE, -0.4 + k * 0.16, 0.42, 0.78); up.rotation.x = Math.PI; on('chest', up, mesh(tooth, BONE, -0.4 + k * 0.16, 0.12, 0.57)); } a.bones.get('head')!.scale.setScalar(0.01); for (const x of [-0.22, 0.22]) { const e = glow(0xff5030, 0.5, 1); e.position.set(x, 0.72, 0.8); on('chest', e); } }
  if (kind === 'colossus') { for (const [x, y, z, k] of [[0.62, 0.5, 0, 1], [-0.62, 0.5, 0, 1], [0.25, 0.3, -0.45, 0.85], [-0.25, 0.42, -0.45, 0.9]]) { const m = mesh(rock, STONE, x, y, z); m.scale.setScalar(k); m.rotation.set(x * 3, y * 5, z * 4); on('chest', m); } on('handslotr', mesh(club, STONE, 0, 0.55)); }
  if (kind === 'bell') { const skirt = bell(1.15); skirt.scale.y *= 0.8; skirt.position.y = -0.5; on('hips', skirt); const crown = bell(1.25); crown.position.y = 0.5; on('head', crown); const g = new T.Group(); g.add(mesh(shaft, WOOD)); const b = bell(0.6); b.position.y = 0.5; g.add(b); g.position.y = 0.3; g.scale.setScalar(1.15); on('handslotr', g); }
  if (kind === 'miner' || kind === 'foreman') { const h = prop('armas', '~helmet', 1.02); h.position.set(0, 0.62, 0); on('head', h); const l = glow(0xffe09a, 1.3, 0.8); l.position.set(0, 0.9, 0.75); on('head', l); const k = prop('armas', '~keg', kind === 'miner' ? 1 : 1.15); k.position.set(0, 0.3, -0.5); k.rotation.z = 0.35; on('chest', k); }
  if (kind === 'foreman') { a.bones.get('handslotr')!.children[0].scale.setScalar(1.35); for (const s of [-1, 1]) { const m = mesh(club, WOOD, s * 0.6, 0.55, -0.05); m.rotation.z = Math.PI / 2; m.scale.set(0.8, 0.45, 0.8); on('chest', m, mesh(rock, IRON, s * 0.62, 0.62, 0)); } }
  if (kind === 'drowned') { const w = prop('armas', '~weed', 1.2); w.position.set(0, 0.95, 0.1); on('head', w); const c = prop('armas', '~weed', 1.3); c.position.set(0.05, 0.62, 0.38); on('chest', c); const l = prop('armas', '~weed', 0.8); l.position.set(0, 0.1, 0); on('handslotl', l); }
  if (kind === 'snuffer') { const h = prop('armas', '~snuffer', 1.05); h.position.set(0, 0.6, 0); h.rotation.x = -0.12; on('head', h); const g = glow(0xffd98a, 1.8, 0.8); g.name = 'flame'; g.position.set(0, 1.1, 0); on('handslotl', g); }
  if (kind === 'halberdier') { const c = mesh(tooth, paint(0x7a2440), 0, 1.02, -0.05); c.scale.set(2.2, 3.4, 4.5); on('head', c); on('chest', mesh(tabard, paint(0x7a2440), 0, 0.12, 0.42)); }
  if (kind === 'herald') { on('chest', mesh(tabard, paint(0xd9a640), 0, 0.1, 0.42), mesh(tabard, paint(0xd9a640), 0, 0.1, -0.42)); const g = glow(0xffe08a, 1.6, 0.5); g.position.y = 0.6; on('head', g); }
  if (kind === 'thief') { const h = mesh(hood, paint(0x3c2f58), 0, 0.72, -0.08); h.rotation.x = -0.28; const k = mesh(ball, paint(0x6b5a48), 0.1, 0.2, -0.5); k.scale.setScalar(2.4); on('head', h); on('chest', k); const g = glow(0xffd98a, 2.2, 0.9); g.name = 'loot'; g.visible = false; g.position.set(0.1, 0.4, -0.6); on('chest', g); }
  if (kind === 'king') { const c = prop('armas', '~crown', 1.05); c.position.y = 0.98; on('head', c); const w = mesh(cape, paint(0x5a2448), 0, -0.25, -0.42); w.rotation.x = 0.16; on('chest', w); for (const s of [-1, 1]) { const m = mesh(rock, paint(0xd9a641, KIND.metal), s * 0.56, 0.5, 0); m.scale.setScalar(0.55); on('chest', m); } a.bones.get('handslotr')!.children[0]?.scale.setScalar(1.4); }
  if (elite && layer('glow')) { a.embers(1.9); const e = glow(EYES[elite], 1.5, 0.5); e.position.set(0, 0.62, 0.42); on('head', e); }
  if (elite) a.glow.set(TRAIT_GLOW[elite]).multiplyScalar(0.55); else if (small) a.glow.set(0x4a1f70);
  return a;
}
