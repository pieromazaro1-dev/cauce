import * as T from 'three';
import type { EnemyKind, Trait } from '../core/data';
import { Actor, prop, type CharId } from './assets';
import { glow } from './fx';

/** Piezas propias, hechas con código, que dan a cada enemigo su silueta. Se comparten: nunca se liberan. */
const paint = (color: number) => new T.MeshLambertMaterial({ color, flatShading: true });
const BRONZE = paint(0xc98a3c), DARK = paint(0x3a3140), WOOD = paint(0x7a4f30), IRON = paint(0x8d97a6), STONE = paint(0x8b8794), BONE = paint(0xf2ead6);
const bellGeo = new T.LatheGeometry([[0.02, 1], [0.24, 0.98], [0.34, 0.84], [0.4, 0.5], [0.5, 0.2], [0.68, 0], [0.62, 0]].map(([x, y]) => new T.Vector2(x, y)), 14);
const BELL_MAT = new T.MeshLambertMaterial({ color: 0xc98a3c, flatShading: true, side: T.DoubleSide });
const mesh = (g: T.BufferGeometry, m: T.Material, x = 0, y = 0, z = 0) => { const o = new T.Mesh(g, m); o.position.set(x, y, z); o.castShadow = true; return o; };
export function bell(s: number) { const g = new T.Group(); g.add(mesh(bellGeo, BELL_MAT), mesh(ball, DARK, 0, 0.02), mesh(loop, BRONZE, 0, 1.05)); g.scale.setScalar(s); return g; }
const ball = new T.IcosahedronGeometry(0.16, 1), loop = new T.TorusGeometry(0.12, 0.045, 5, 10), hat = new T.ConeGeometry(0.62, 0.5, 9), brim = new T.CylinderGeometry(0.86, 0.9, 0.07, 12), shaft = new T.CylinderGeometry(0.045, 0.045, 1.5, 6), blade = new T.BoxGeometry(0.42, 0.5, 0.06), rock = new T.DodecahedronGeometry(0.42, 0), tooth = new T.ConeGeometry(0.07, 0.2, 4), hood = new T.ConeGeometry(0.66, 0.95, 7), club = new T.CylinderGeometry(0.34, 0.16, 1.5, 7), auraGeo = new T.RingGeometry(0.965, 1, 48).rotateX(-Math.PI / 2);

type Base = [CharId, string | undefined, string | undefined, number, { tint?: number; eyes?: number }?];
const LOOK: Record<Exclude<EnemyKind, 'boss' | 'debt'>, Base> = {
  minion: ['Skeleton_Minion', 'Skeleton_Blade', undefined, 0.95], guard: ['Skeleton_Warrior', 'Skeleton_Axe', 'Skeleton_Shield_Large_A', 1.08], stalker: ['Skeleton_Rogue', 'dagger', 'dagger', 0.95], mage: ['Skeleton_Mage', 'Skeleton_Staff', undefined, 1],
  archer: ['Skeleton_Rogue', 'crossbow_2handed', undefined, 1, { tint: 0x9fd88a, eyes: 0xd8ff70 }], ringer: ['Skeleton_Minion', undefined, undefined, 1, { tint: 0xffd98a, eyes: 0xffc040 }], digger: ['Skeleton_Minion', undefined, undefined, 1.06, { tint: 0xb89a80, eyes: 0xb070ff }],
  mimic: ['Skeleton_Minion', undefined, undefined, 1.15, { tint: 0xd8b8a0, eyes: 0xff5030 }], colossus: ['Skeleton_Warrior', undefined, undefined, 1.62, { tint: 0xa9a6bc, eyes: 0xff9040 }], bell: ['Skeleton_Mage', undefined, undefined, 1.9, { tint: 0x8fd8d0, eyes: 0xffd060 }],
};
export const TRAIT_GLOW: Record<Trait, number> = { swift: 0x1f6fff, armored: 0x8a6a20, explosive: 0xc02a10, frost: 0x20a8c8, twin: 0x9030c0 };

export function treasurer() { const a = new Actor('Skeleton_Warrior', { tint: 0xffcf60, eyes: 0xff5030, scale: 1.95 }); a.hold('r', 'axe_2handed', 'armas', 1.1); for (const [bone, x, y, z, s] of [['chest', 0.55, 0.55, 0, 0.42], ['chest', -0.55, 0.55, 0, 0.42], ['chest', 0, 0.2, -0.5, 0.8]] as const) { const c = prop('mazmorra', s > 0.5 ? 'coin_stack_large' : 'coin_stack_medium', s); c.position.set(x, y, z); a.bones.get(bone)!.add(c); } return a; }

export function foeActor(kind: Exclude<EnemyKind, 'debt'>, elite?: Trait, small = false): Actor {
  if (kind === 'boss') return treasurer();
  const [id, r, l, s, o] = LOOK[kind], a = new Actor(id, { scale: s * (elite ? 1.3 : small ? 0.8 : 1), eyes: elite ? 0xff5030 : o?.eyes ?? 0x7ff0ff, tint: o?.tint });
  a.hold('r', r); a.hold('l', l);
  const on = (bone: string, ...m: T.Object3D[]) => a.bones.get(bone)!.add(...m);
  if (kind === 'archer') { const q = prop('armas', 'quiver', 1.1); q.position.set(0.1, 0.35, -0.38); q.rotation.z = 0.5; on('chest', q); const h = mesh(hood, paint(0x3f6b3a), 0, 0.72, -0.08); h.rotation.x = -0.28; on('head', h); }
  if (kind === 'ringer') { const b = bell(0.72); b.position.set(0, -0.62, 0); on('handslotr', b); const t = bell(0.62); t.position.y = 0.86; on('head', t); const g = new T.Mesh(auraGeo, new T.MeshBasicMaterial({ color: 0xffd060, transparent: true, opacity: 0.55, depthWrite: false, fog: false })); g.name = 'aura'; g.position.y = 0.09; g.scale.setScalar(5.5 / a.root.scale.x); a.root.add(g); }
  if (kind === 'digger') { const g = new T.Group(); g.add(mesh(shaft, WOOD), mesh(blade, IRON, 0, 0.95)); g.position.y = 0.3; on('handslotr', g); on('head', mesh(brim, DARK, 0, 0.62), mesh(hat, DARK, 0, 0.88)); const w = glow(0xb070ff, 1.1, 0.5); w.position.set(0, 0.1, 0); on('handslotl', w); }
  if (kind === 'mimic') { const c = prop('mazmorra', 'chest', 1.05); c.position.set(0, -0.35, 0.05); on('chest', c); for (let k = 0; k < 6; k++) { const up = mesh(tooth, BONE, -0.4 + k * 0.16, 0.42, 0.78); up.rotation.x = Math.PI; on('chest', up, mesh(tooth, BONE, -0.4 + k * 0.16, 0.12, 0.57)); } a.bones.get('head')!.scale.setScalar(0.01); for (const x of [-0.22, 0.22]) { const e = glow(0xff5030, 0.5, 1); e.position.set(x, 0.72, 0.8); on('chest', e); } }
  if (kind === 'colossus') { for (const [x, y, z, k] of [[0.62, 0.5, 0, 1], [-0.62, 0.5, 0, 1], [0.25, 0.3, -0.45, 0.85], [-0.25, 0.42, -0.45, 0.9]]) { const m = mesh(rock, STONE, x, y, z); m.scale.setScalar(k); m.rotation.set(x * 3, y * 5, z * 4); on('chest', m); } on('handslotr', mesh(club, STONE, 0, 0.55)); }
  if (kind === 'bell') { const skirt = bell(1.15); skirt.scale.y *= 0.8; skirt.position.y = -0.5; on('hips', skirt); const crown = bell(1.25); crown.position.y = 0.5; on('head', crown); const g = new T.Group(); g.add(mesh(shaft, WOOD)); const b = bell(0.6); b.position.y = 0.5; g.add(b); g.position.y = 0.3; g.scale.setScalar(1.15); on('handslotr', g); }
  if (elite) a.glow.set(TRAIT_GLOW[elite]).multiplyScalar(0.55); else if (small) a.glow.set(0x4a1f70);
  return a;
}
