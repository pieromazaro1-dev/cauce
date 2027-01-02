import { BEHIND } from '../core/goal';
import { signOf } from '../core/emblems';
import { emblem } from './emblems';
import { bed, BRIDGE, FEAST, GATES, HOMES, SPOTS, STALL, river, hill, source } from '../core/village';
import * as T from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import type { Profile, Building } from '../core/profile';
import type { Room, Usable } from '../core/room';
import type { RoomType } from '../core/run';
import { Rng } from '../core/rng';
import { Noise } from '../core/noise';
import { LOST } from '../core/data';
import { Shafts, Flames, Motes, flock, flowing, turf, waterMat } from './alive';
import { Batch, part, prop } from './assets';
import { brimming } from './brillo';
import { layer } from './capas';
import { Cloth, type Ball } from './fisica';
import { reflectable } from './mirror';
import { join, type Bit } from './tools';
import { KIND, LIT, finish, surface } from './surface';
import { anchors, beam, glow } from './fx';
import { FLOOD, MINE, flood } from './mine';
import { PALACE, court, feast } from './palace';
import { chapter } from '../core/lore';
import { hasWork, riverLights, wellOpen } from '../core/works';
import { petals, works } from './works';
import { shoal } from './fish';
import { ZONES } from '../core/run';
import { gateways, lamps, massif, vault, waystone, wilderness } from './wild';

export interface Place { group: T.Group; bg: number; fog: [number, number]; hemi: [number, number, number]; sun: [number, number, T.Vector3]; hero: [number, number]; lights: [number, number, number, number, number?][]; tick?: (t: number, dt: number) => void; marks: Map<number, T.Object3D>; /** Cuánta sombra de nube pasa por encima y con qué fuerza sopla. */ sky?: [number, number]; /** Altura del agua o suelo que refleja, si ahora se ve. */ mirror?: () => number | undefined }
const HALF = Math.PI / 2, FIRE = [FEAST[0], 0.5, FEAST[1]] as const;

const THEMES: Record<Exclude<RoomType, 'village'>, { bg: number; torch: number; tint: number; floor: number; sky: number; banner: string }> = {
  dark: { bg: 0x07060f, torch: 0xffb45a, tint: 0xa8a4cc, floor: 0x9490b8, sky: 0x6a68b0, banner: 'banner_patternA_red' }, flood: { bg: 0x0a1722, torch: 0x8fe0ff, tint: 0xb0cade, floor: 0x9cb4c6, sky: 0x74aacc, banner: 'banner_red' },
  sleeper: { bg: 0x160f1c, torch: 0xff8a6a, tint: 0xdcb8cc, floor: 0xbca6b8, sky: 0xb080a8, banner: 'banner_patternA_red' }, hoard: { bg: 0x1f160a, torch: 0xffd060, tint: 0xf4dca6, floor: 0xd2c09c, sky: 0xd4ac60, banner: 'banner_yellow' },
  combat: { bg: 0x120f1f, torch: 0xffa04a, tint: 0xc9c2e6, floor: 0xb4aed0, sky: 0x8f8ad6, banner: 'banner_red' }, elite: { bg: 0x1d0b14, torch: 0xff5a3c, tint: 0xe3b5b8, floor: 0xc4a4ac, sky: 0xc8788a, banner: 'banner_patternA_red' },
  treasure: { bg: 0x1b140a, torch: 0xffc45a, tint: 0xf0dcb0, floor: 0xcfc0a8, sky: 0xc9a86a, banner: 'banner_yellow' }, shrine: { bg: 0x081a18, torch: 0x5affc0, tint: 0xb6e6d8, floor: 0xa9c0bc, sky: 0x6bd1bd, banner: 'banner_patternB_yellow' },
  merchant: { bg: 0x18102a, torch: 0xc98bff, tint: 0xd9c4f2, floor: 0xb4a8c8, sky: 0xa98be0, banner: 'banner_patternB_yellow' }, story: { bg: 0x101722, torch: 0xffd9a0, tint: 0xc2d2e6, floor: 0xa3b4cb, sky: 0x92b4dd, banner: 'banner_red' },
  secret: { bg: 0x141005, torch: 0xffd76a, tint: 0xffe6ae, floor: 0xd8c8a4, sky: 0xffd98a, banner: 'banner_yellow' }, boss: { bg: 0x1a0d08, torch: 0xffb040, tint: 0xf2cfa0, floor: 0xc4a88e, sky: 0xd99a5c, banner: 'banner_patternB_yellow' },
};

export function dungeon(room: Room): Place {
  finish(room.place);
  if (room.place === 'forest' || room.place === 'ruins') { const w = wilderness(room); for (const u of room.uses) mark(u, w.group, w.marks); return w; }
  const deep = room.place === 'mines', base = THEMES[room.type as Exclude<RoomType, 'village'>], royal = room.place === 'palace', t = royal ? { ...base, ...PALACE, bg: room.type === 'boss' ? 0x1c0f24 : PALACE.bg } : deep ? { ...base, ...MINE, bg: room.type === 'boss' ? 0x101a1c : MINE.bg } : base, b = new Batch(), r = new Rng(room.run!.seed + room.run!.depth * 13 + (room.type === 'secret' ? 7 : 0)), { hw, hd } = room;
  const group = new T.Group(), marks = new Map<number, T.Object3D>(), lights: Place['lights'] = [], flames: T.Sprite[] = [], fire = new Flames(), motes = new Motes(room.run!.depth + 2);
  // Cada losa saca su tono de un ruido con la semilla de la sala: manchas amplias que no se repiten.
  const spots = new Noise(room.run!.seed + room.run!.depth * 7), stain = (c: number, x: number, z: number) => layer('relief') ? new T.Color(c).multiplyScalar(0.84 + 0.34 * spots.sum(x * 0.16, z * 0.16, 3)).getHex() : c;
  const dirt = deep || !royal && room.type === 'story' || room.type === 'secret';
  for (let x = -hw - 1; x < hw + 3; x += 4) for (let z = -hd - 1; z < hd + 6; z += 4) b.add('mazmorra', dirt ? (r.next() < 0.3 ? 'floor_dirt_large_rocky' : 'floor_dirt_large') : (Math.abs(x + 1) > hw - 2 || z + 1 < -hd + 2) && !royal && r.next() < 0.22 ? 'floor_tile_large_rocks' : 'floor_tile_large', x + 1, z + 1, { rot: r.int(4) * HALF, tint: stain(t.floor, x, z), y: r.next() * 0.02 });
  const wall = (a: number, c: number, at: (v: number) => [number, number, number]) => {
    if (c - a < 0.4) return; const n = Math.max(1, Math.round((c - a) / 4)), w = (c - a) / n;
    for (let k = 0; k < n; k++) { const [x, z, rot] = at(a + w * (k + 0.5)); if (deep) { b.add('minas', ['wall_scaffold', 'wall_scaffold', 'wall_window_closed_scaffold', 'wall_archedwindow_gated_scaffold'][r.int(w > 2.5 ? 4 : 2)], x, z, { rot, sx: w / 4, tint: t.tint }); continue; } if (royal) { b.add('mazmorra', w > 2.5 ? ['wall_arched', 'wall_pillar', 'wall_window_closed', 'wall_pillar'][k % 4] : 'wall', x, z, { rot, sx: w / 4, tint: t.tint }); continue; } b.add('mazmorra', ['wall', 'wall', 'wall', 'wall_broken', 'wall_pillar', 'wall_shelves'][r.int(w > 2.5 ? 6 : 3)], x, z, { rot, sx: w / 4, tint: t.tint }); }
  };
  const back = (v: number): [number, number, number] => [v, -hd - 0.5, 0];
  // Las puertas se ven desde el principio, cerradas: el jugador sabe hacia dónde va.
  const doors = room.type === 'boss' ? [] : room.run!.next.length === 1 ? [0] : [-3.5, 3.5]; let from = -hw;
  for (const d of doors) { wall(from, d - 2, back); b.add(deep ? 'minas' : 'mazmorra', deep ? 'wall_doorway_scaffold' : 'wall_doorway', d, -hd - 0.5, { tint: t.tint }); from = d + 2; const dark = new T.Mesh(new T.PlaneGeometry(2.4, 3.4), new T.MeshBasicMaterial({ color: 0x000000 })); dark.position.set(d, 1.6, -hd - 1.02); group.add(dark); }
  wall(from, hw, back);
  const crack = room.uses.find(u => u.kind === 'crack');
  for (const s of [-1, 1]) {
    const at = (v: number): [number, number, number] => [s * (hw + 0.5), v, -s * HALF];
    if (crack && Math.sign(crack.x) === s) { wall(-hd, crack.z - 2, at); b.add('mazmorra', 'wall_cracked', s * (hw + 0.5), crack.z, { rot: -s * HALF, tint: t.tint }); wall(crack.z + 2, hd + 4, at); const g = glow(0xffd76a, 1.6, 0.25); g.position.set(s * (hw - 0.1), 1.4, crack.z); group.add(g); marks.set(crack.id, g); }
    else wall(-hd, hd + 4, at);
    b.add('mazmorra', 'pillar', s * hw, -hd, { tint: t.tint });
  }
  for (const [x, z, rot, on] of [[0, -hd + 0.12, 0, doors.length !== 1], [-hw + 0.1, -hd / 2, HALF, true], [hw - 0.1, -hd / 2, -HALF, true], [-hw + 0.1, hd / 2, HALF, true], [hw - 0.1, hd / 2, -HALF, true]] as const) {
    if (!on || crack && Math.abs(crack.x - x) < 1.5 && Math.abs(crack.z - z) < 2.5) continue;
    b.add('mazmorra', 'torch_mounted', x, z, { y: 2.2, rot }); const g = glow(t.torch, 3.2, 0.75); g.position.set(x + Math.sin(rot) * 0.5, 3, z + Math.cos(rot) * 0.5); group.add(g); flames.push(g); motes.put('ember', 7, [g.position.x - 0.15, g.position.x + 0.15, 2.8, 3, g.position.z - 0.1, g.position.z + 0.1], { life: 1.7, size: 0.075, color: [t.torch, 0xffd9a0], vel: [0, 0.9, 0], wander: 0.12 }); lights.push([g.position.x, 2.8, g.position.z, t.torch]);
  }
  const flags: ((dt: number, room: Room) => void)[] = [];
  if (doors.length !== 1) for (const x of [-1.6, 1.6]) if (room.type === 'boss' || doors.length === 0) { if (layer('physics')) flags.push(hang(group, t.banner, x * 2, 0.3, -hd)); else b.add('mazmorra', t.banner, x * 2, -hd + 0.0, { y: 0.3 }); }
  if (deep) for (const o of room.obstacles) { if ('r' in o && room.solid.has(o)) b.add('mazmorra', 'pillar', o.x, o.z, { s: 0.75, sy: 1.1, tint: 0x9a7452 }); }
  else for (const o of room.obstacles) if ('r' in o && room.solid.has(o)) b.add('mazmorra', royal || r.next() < 0.5 || room.type === 'boss' ? 'pillar_decorated' : 'pillar', o.x, o.z, { sy: 0.8, tint: t.tint });
  // Decorado pegado a los muros: da vida sin estorbar el combate.
  const junk = royal || room.type === 'boss' && !deep || room.type === 'treasure' || room.type === 'hoard' || room.type === 'secret' ? ['coin_stack_large', 'coin_stack_medium', 'chest_gold', 'coin_stack_large', 'coin_stack_small'] : deep ? ['barrel_large', 'crates_stacked', 'rubble_half', 'keg', 'box_large', 'rubble_large'] : ['barrel_large', 'barrel_small_stack', 'box_large', 'crates_stacked', 'box_small', 'keg', 'candle_triple'];
  for (let k = 0; k < (room.type === 'boss' ? 12 : 7); k++) { const s = k % 2 ? 1 : -1, z = r.range(-hd + 1, hd - 3); if (crack && Math.sign(crack.x) === s && Math.abs(z - crack.z) < 2.6 || Math.abs(z) > hd - 2.4 && s < 0 || [...room.walls].some(o => 'hw' in o && Math.abs(o.x - s * (hw - 0.55)) < o.hw + 0.4 && Math.abs(o.z - z) < o.hd + 0.6)) continue; b.add('mazmorra', junk[r.int(junk.length)], s * (hw - 0.55), z, { rot: r.next() * 6, s: 0.72 }); }
  if (deep && room.type !== 'boss') for (const [n, x, z, s] of [['resource_stone', -hw + 1.3, -hd + 1.4, 2.6], ['wheelbarrow', hw - 1.4, -hd + 1.6, 3.4], ['resource_lumber', hw - 1.1, hd - 2.6, 2.4]] as const) if (!room.uses.some(u => Math.hypot(u.x - x, u.z - z) < 2) && ![...room.walls].some(o => 'hw' in o && Math.abs(o.x - x) < o.hw + 1 && Math.abs(o.z - z) < o.hd + 1)) b.add('aldea', n, x, z, { s, rot: r.next() * 6 });
  const stones = massif(room); if (stones) group.add(stones); const lampTick = lamps(room, group, lights), wet = room.tide ? flood(room, group, b) : undefined, floorTick = royal ? court(room, group) : deep ? undefined : vault(room, group, t.tint), tideTick = (now: number, dt: number) => { wet?.(now, dt); floorTick?.(now, dt); lampTick(now, dt); };
  if (room.type === 'story' && royal) b.add('mazmorra', 'table_medium', -1.8, -2.6, { s: 0.9 }).add('mazmorra', 'candle_triple', -1.8, -2.6, { y: 0.95, s: 0.8 }).add('mazmorra', 'stool', -3, -2);
  else if (room.type === 'story' && !deep) { b.add('mazmorra', 'table_long_broken', -4, -4, { rot: 0.6 }).add('mazmorra', 'bed_floor', 4.2, -5, { rot: 0.2 }).add('mazmorra', 'stool', 2.8, -3).add('mazmorra', 'candle_triple', 1.6, -3, {}); }
  for (const u of room.uses) mark(u, group, marks, b);
  for (const w of b.wicks) { const big = w.y > 2; fire.put(w.x, w.y - (big ? 0.12 : 0.03), w.z, big ? 0.72 : 0.2, big ? t.torch : 0xffa040); }
  // Polvo que flota en toda la sala y, según la zona, goteras, brasas o motas de oro.
  motes.put('dust', 46, [-hw, hw, 0.4, 4, -hd, hd], { life: 9, size: 0.09, color: [deep ? 0x9fd8d8 : royal ? 0xffe0a0 : 0xb8c4f0], vel: [0.06, 0.05, 0.04], wander: 0.5 });
  if (deep || !royal) motes.put('drip', deep ? 14 : 7, [-hw + 0.5, hw - 0.5, 4.6, 5, -hd + 0.5, hd - 1], { life: 1, size: 0.16, color: [deep ? 0xa8e8f0 : 0x8098c8] });
  if (royal) motes.put('fly', 16, [-hw, hw, 0.4, 3, -hd, hd], { life: 6, size: 0.1, color: [0xffd070], vel: [0, 0.12, 0], wander: 0.4 });
  if (room.solid.size && !deep) group.add(anchors([...room.solid].flatMap((o): [number, number, number][] => 'r' in o ? [[o.x, o.z, o.r * 2.3]] : []), 0.04));
  // Haces: de las ventanas en el Palacio, de los respiraderos en las Minas y de las grietas del techo en la Cripta.
  const rays = new Shafts(), ray = royal ? 0xffd890 : deep ? 0x9fe8e0 : 0xa8c0ff; for (const [x, z, w, k] of [[-hw + 2.2, -hd + 3.4, 1.3, 0.2], [hw - 2.6, -hd * 0.1, 1.1, 0.16], [-hw + 1.8, hd * 0.45, 1.2, 0.14], [hw - 1.6, hd * 0.75, 1.5, 0.14]] as const) { rays.put([x - 2.6, 6.6, z - 2.4], [x, 0.05, z], w, ray, k * (royal ? 1.15 : 1)); motes.put('fly', 5, [x - 1.8, x + 0.3, 0.4, 3.6, z - 1.6, z + 0.3], { life: 8, size: 0.09, color: [ray, 0xffffff], vel: [0.03, -0.05, 0.02], wander: 0.3 }); }
  for (const d of doors) rays.put([d, 2.7, -hd - 0.5], [d, 0.05, -hd + 3], 1.25, t.torch, 0.16);
  group.add(rays.build()); const fade = (dt: number) => { rays.power.value += ((room.dark ? 0.15 : 1) - rays.power.value) * Math.min(1, dt * 4); };
  group.add(reflectable(b.build()), reflectable(fire.build()), motes.build());
  let time = 0;
  return { group, bg: t.bg, fog: [24, 44], hemi: [new T.Color(t.sky).lerp(new T.Color(0xb8b4c8), 0.55).getHex(), 0x3a2c40, 1.75], sun: [0xfff0dc, 1.5, new T.Vector3(-5, 14, 7)], hero: [0xffd9a8, 26], lights, marks, sky: [0, 0.8], mirror: () => room.tide && room.tide.level > 0.01 ? room.tide.level * (FLOOD + 0.3) - 0.3 : 0.03, tick: (now, dt) => { time += dt; for (const f of flags) f(dt, room); tideTick(now, dt); fade(dt); fire.on.value = room.dark ? 0 : 1; flames.forEach((f, k) => { f.visible = !room.dark; const v = 1 + Math.sin(time * 11 + k * 7) * 0.05 + Math.sin(time * 23 + k) * 0.04; f.scale.setScalar(3.2 * v); }); } };
}

/** Estandarte de tela: cuelga de su barra, ondea y se aparta si alguien lo roza. */
function hang(group: T.Group, name: string, x: number, y: number, z: number) {
  const m = prop('mazmorra', name), at = new T.Matrix4().makeTranslation(x, y, z), home = new T.Matrix4(), c = new Cloth(m.geometry, m.material as T.Material, { kind: 'sheet', nu: 4, nv: 8, memory: 0.02 }), who: Ball[] = [[new T.Vector3(), 0.55], [new T.Vector3(), 0.55]]; c.mesh.receiveShadow = true; group.add(reflectable(c.mesh));
  return (dt: number, room: Room) => { const h = room.hero; who[0][0].set(h.x, 0.5, h.z); who[1][0].set(h.x, 1.4, h.z); c.step(dt, at, home, who, 0, 0.7); };
}

/** Altura y fondo de la señal de una salida, desde su sitio en el suelo. */
export const signAt = (u: Usable): [number, number] => u.auto ? [2.9, -0.25] : u.ref === 'way' ? [3.1, 0.1] : [2.3, -0.9];

/** Señal visible de cada cosa con la que se puede interactuar. */
export function mark(u: Usable, group: T.Group, marks: Map<number, T.Object3D>, b?: Batch) {
  const sign = signOf(u);
  const g = new T.Group(); g.position.set(u.x, 0, u.z);
  const add = (o: T.Object3D, y = 0) => { o.position.y += y; g.add(o); return o; };
  /** Un cofre se ve desde la entrada: la niebla apenas lo cubre. El falso lleva el mismo material, para no delatarse. */
  const seen = (n: string) => { const c = prop('mazmorra', n); c.material = surface({ map: (c.material as T.MeshStandardMaterial).map, clear: true }); return c; };
  // El de la Penumbra es de hierro negro, con brasas dentro y una tira encendida bajo la tapa.
  if (u.kind === 'chest' && u.ref === 'lamp') {
    const c = prop('mazmorra', 'chest_gold', 1.12); c.material = surface({ color: 0x3a3646, tint: false, kind: KIND.metal, clear: true }); add(c);
    const ember = new T.MeshBasicMaterial({ color: 0xff7a28, fog: false }); for (const [w, h, d, y] of [[1.98, 0.08, 1.7, 0.8], [0.34, 0.3, 1.74, 0.72]]) { const m = new T.Mesh(new T.BoxGeometry(w, h, d), ember); m.userData.own = true; m.position.z = 0.03; add(m, y); } add(glow(0xff6a20, 3.2, 0.26), 0.9);
  }
  else if (u.kind === 'chest') add(seen('chest')).userData.shy = u.ref === 'mimic';
  if (u.kind === 'gold') { add(seen('chest_gold')); add(glow(0xffc83c, 4, 0.35), 1); }
  if (u.kind === 'cursed') { const c = prop('mazmorra', 'chest_gold'); c.material = surface({ map: (c.material as T.MeshStandardMaterial).map, color: 0xb070ff, clear: true }); add(c); add(glow(0xa040ff, 4.4, 0.6), 1); }
  if (u.kind === 'bag') { const c = prop('mazmorra', 'coin_stack_medium', 0.9); c.position.y = 0.18; g.add(c); const sack = new T.Mesh(new T.SphereGeometry(0.5, 10, 7, 0, 6.3, 0.75, 2.4).scale(1, 0.85, 1), surface({ color: 0x8a5a34 })); sack.position.y = 0.36; sack.castShadow = true; g.add(sack); add(beam(0xffd060, 1.1, 6, 0.55)); add(glow(0xffc83c, 3.4, 0.5), 0.8); }
  if (u.kind === 'hoard') { for (const [n, x, z, s, y] of [['coin_stack_large', 0, 0, 1.5, 0], ['coin_stack_large', -0.75, 0.25, 1.1, 0], ['coin_stack_large', 0.7, 0.3, 1.15, 0], ['coin_stack_medium', 0.1, 0.8, 1.2, 0], ['coin_stack_medium', -0.4, -0.7, 1.3, 0], ['chest_gold', 0.15, -0.35, 0.85, 0.55]] as const) { const c = prop('mazmorra', n, s); c.position.set(x, y, z); c.rotation.y = x * 2 + z; g.add(c); } add(glow(0xffc83c, 6, 0.5), 1.2); add(beam(0xffd060, 2.6, 4.5, 0.4)); }
  if (u.kind === 'altar') { add(prop('mazmorra', 'column', 1.5)); add(prop('mazmorra', 'candle_triple', 0.8), 2.05); add(beam(0x5affc0, 2.4, 5, 0.5)); add(glow(0x5affc0, 4, 0.6), 2.4); }
  if (u.kind === 'merchant' && b) { b.add('mazmorra', 'table_medium', u.x, u.z + 0.9, { s: 0.9 }).add('mazmorra', 'crates_stacked', u.x + 2.6, u.z - 0.6).add('mazmorra', 'trunk_large_A', u.x - 2.4, u.z - 0.4); }
  if (u.kind === 'merchant') for (const [n, x, hue] of [['bottle_A_green', -0.5, 0x5cff90], ['bottle_B_brown', 0.4, 0xff9a40]] as const) { const f = brimming(prop('mazmorra', n), hue); f.position.set(x, 0.9, 1); g.add(f); }
  if (u.kind === 'note') { add(prop('mazmorra', 'stool', 0.9)); add(prop('armas', 'spellbook_open', 0.95), 0.72).rotation.x = -HALF; add(glow(0xfff0c0, 2.6, 0.5), 1); add(beam(0xfff0c0, 1.2, 3, 0.35)); }
  if (u.kind === 'exit' && u.ref === 'way') add(waystone());
  if (u.kind === 'exit') { add(beam(0x8fd8ff, 2.6, 5.5, 0.75)); add(glow(0x8fd8ff, 4, 0.6), 0.6); }
  if (u.kind === 'door') { add(beam(0xffe2a0, 2.6, 4, 0.55)); add(glow(0xffd080, 3.6, 0.5), 1.4); }
  // La señal: sobre el arco si lo hay; si no, en su propio poste. Inclinada hacia la cámara.
  if (sign) { const e = emblem(sign, u.auto ? BEHIND[u.to!][0] : 0), [y, z] = signAt(u); e.position.set(0, y, z); e.rotation.x = -0.62; if (!u.auto) { e.scale.setScalar(0.8); const post = new T.Mesh(new T.CylinderGeometry(0.11, 0.16, y, 6), surface({ color: 0x6a6878, tint: false })); post.position.set(0, y / 2, z - 0.2); post.castShadow = true; if (u.ref !== 'way') g.add(post); } g.add(e); }
  if (u.kind === 'site') { add(prop('aldea', 'resource_lumber', 3)); add(beam(0xffd166, 1.8, 3.4, 0.4)); }
  if (u.kind === 'crypt') { const c = u.ref === 'forest' ? 0x9ae060 : u.ref === 'ruins' ? 0xffe090 : u.ref === 'mines' ? 0x4ad8e0 : u.ref === 'palace' ? 0xffc85a : 0xa070ff; add(beam(c, 2.6, 4, 0.22)); add(glow(c, 5, 0.3), 1.6); }
  if (g.children.length) { group.add(g); marks.set(u.id, g); }
}

// ---------- Aldea ----------
/** Puesto con toldo a rayas, hecho por código, y género de los paquetes que ya se descargan. */
function stall(group: T.Group, b: Batch, [x, z]: readonly [number, number] = STALL, cloth = 0x2f9a86) {
  const g = new T.Group(), box = (w: number, h: number, d: number, c: number, px: number, py: number, pz: number, rx = 0) => { const m = new T.Mesh(new T.BoxGeometry(w, h, d), surface({ color: c, tint: false, kind: h < 0.1 ? KIND.cloth : h > 1.5 ? 2.2 : 2 })); m.position.set(px, py, pz); m.rotation.x = rx; m.castShadow = true; m.userData.own = true; g.add(m); };
  for (const s of [-1, 1]) { box(0.13, 2.3, 0.13, 0x6b4326, s * 1.45, 1.15, 0.55); box(0.13, 2.8, 0.13, 0x6b4326, s * 1.45, 1.4, -0.75); }
  box(3, 0.9, 0.7, 0x8a5a34, 0, 0.45, 0.4); box(3.1, 0.1, 0.85, 0xb07a48, 0, 0.93, 0.4); for (let k = 0; k < 6; k++) box(0.55, 0.07, 1.9, k % 2 ? 0xf2e6cc : cloth, -1.375 + k * 0.55, 2.62, -0.1, 0.36);
  g.position.set(x - 0.1, 0, z - 1.7); group.add(g);
  b.add('mazmorra', 'barrel_small_stack', x + 1.9, z - 1.5, { s: 0.7 }).add('mazmorra', 'box_small', x - 0.9, z - 1.35, { y: 0.98, s: 0.45 }).add('mazmorra', 'candle_triple', x + 0.9, z - 1.35, { y: 0.98, s: 0.6 });
}
/** Faroles de la aldea: poste, brazo y cristal encendido. */
const POSTS: [number, number, number][] = [[2.3, -6.4, 1], [-3.1, -1.9, -1], [3.2, 2.5, 1], [-6.6, 2.7, 1], [6.9, -4.9, -1], [-12.6, -3.2, 1], [1.9, 8.8, 1], [8.9, -2, 1], [-15.2, 5.4, -1]];
const post = (x: number, z: number, s: number): Bit[] => { const at = (g: T.BufferGeometry, a: number, y: number) => g.translate(x + a * s, y, z); return [[at(new T.CylinderGeometry(0.07, 0.1, 2.7, 6), 0, 1.35), 0x5f4028], [at(new T.CylinderGeometry(0.17, 0.22, 0.3, 6), 0, 0.15), 0x7d7a80], [at(new T.BoxGeometry(0.78, 0.08, 0.08), 0.3, 2.62), 0x5f4028], [at(new T.CylinderGeometry(0.03, 0.03, 0.16, 5), 0.58, 2.52), 0x5a5a62], [at(new T.ConeGeometry(0.21, 0.16, 6), 0.58, 2.4), 0x5a5a62], [at(new T.CylinderGeometry(0.12, 0.15, 0.3, 6), 0.58, 2.18), LIT], [at(new T.CylinderGeometry(0.18, 0.15, 0.06, 6), 0.58, 2.01), 0x5a5a62]]; };
/** Ventanas encendidas por edificio: posición sobre la fachada, en la escala de la pieza, con marco de madera. */
const PANES: Record<string, [number, number, number][]> = { building_home_A_red: [[-0.21, 0.2, 0.3], [0.21, 0.2, 0.3], [0, 0.475, 0.32]], building_home_A_yellow: [[-0.21, 0.2, 0.3], [0.21, 0.2, 0.3]], building_home_B_blue: [[-0.12, 0.36, 0.2], [-0.12, 0.72, 0.2]], building_home_B_green: [[-0.12, 0.36, 0.2], [-0.12, 0.72, 0.2]], building_tavern_yellow: [[0.09, 0.38, 0.27], [-0.31, 0.36, 0.27]] };
const panes = (n: string, x: number, z: number, rot: number, s: number): Bit[] => (PANES[n] ?? []).flatMap(([a, y, d]): Bit[] => [[new T.BoxGeometry(0.12, 0.14, 0.03), 0x6a4630], [new T.BoxGeometry(0.09, 0.11, 0.04), LIT], [new T.BoxGeometry(0.014, 0.11, 0.05), 0x6a4630], [new T.BoxGeometry(0.09, 0.014, 0.05), 0x6a4630]].map(([g, c]): Bit => [(g as T.BufferGeometry).translate(a, y, d).scale(s, s, s).rotateY(rot).translate(x, 0, z), c as number]));
/** Cuerdas de banderines sobre la plaza: aparecen cuando la aldea empieza a tener algo que celebrar. */
const ROPES: [number, number, number, number][] = [[-3.1, -1.9, 2.3, -6.4], [-3.1, -1.9, -6.6, 2.7], [3.2, 2.5, 6.9, -4.9], [3.2, 2.5, 1.9, 8.8]];
function bunting(n: number): Bit[] { const out: Bit[] = [], hues = [0xe05a4a, 0xffc94d, 0x4fb4c8, 0x8fc060]; for (const [x1, z1, x2, z2] of ROPES.slice(0, n)) { const len = Math.hypot(x2 - x1, z2 - z1), m = Math.round(len / 0.62), rot = Math.atan2(x2 - x1, z2 - z1) + HALF, y = (k: number) => 2.95 - Math.sin(k * Math.PI) * 0.55; for (let k = 0; k < m; k++) { const a = (k + 0.5) / m, x = x1 + (x2 - x1) * a, z = z1 + (z2 - z1) * a; out.push([new T.ConeGeometry(0.2, 0.36, 3, 1).scale(1, 1, 0.12).rotateX(Math.PI).rotateY(rot).translate(x, y(a) - 0.2, z), hues[k % 4]], [new T.BoxGeometry(len / m + 0.04, 0.025, 0.025).rotateZ((y(k / m) - y((k + 1) / m)) / (len / m) * -1).rotateY(rot).translate(x, y(a), z), 0x5a4a3a]); } } return out; }
/** Cielo y luz de cada capítulo: el valle empieza apagado y se va despejando. */
const SKY = [[0x8f9fb0, 0xc4ccd8, 1.75, 0xe0d4c8, 1.7], [0x98bccf, 0xd4e4f0, 1.85, 0xf4dcbc, 2.2], [0x9accdf, 0xdaeefc, 1.9, 0xfce0b4, 2.45], [0x9fd4ec, 0xdff1ff, 1.9, 0xffe2b0, 2.6], [0x9fd4ec, 0xdff1ff, 1.9, 0xffe2b0, 2.6]];
export function village(room: Room, p: Profile): Place {
  finish('village'); const at = Math.max(0, chapter(p)), sky = SKY[at];
  const group = new T.Group(), marks = new Map<number, T.Object3D>(), b = new Batch(), r = new Rng(77), S = 4.3, fire = new Flames(), air = new Motes(); let spin: T.Object3D | undefined;
  for (const [k, s] of Object.entries(SPOTS)) { if (!s.piece) { if (p.build[k as Building]) { stall(group, b, [s.x + 0.1, s.z + 1.7], 0xc8543c); b.add('aldea', 'crate_A_big', s.x - 2, s.z + 0.9, { s: 4.4 }).add('aldea', 'sack', s.x + 2, s.z + 0.8, { s: 5 }); } else b.add('aldea', 'building_scaffolding', s.x, s.z, { s: S * 0.5 }); continue; } if (p.build[k as Building]) b.add('aldea', s.piece, s.x, s.z, { s: S * (s.hw ? 0.86 : 1) }); else if (s.hw) b.add('aldea', 'building_destroyed', s.x, s.z, { s: S * 0.7 }).add('aldea', 'building_scaffolding', s.x, s.z, { s: S * 0.6 }); else b.add('aldea', 'building_destroyed', s.x, s.z, { s: S * 0.95 }).add('aldea', 'building_scaffolding', s.x, s.z, { s: S * 0.85 }); }
  HOMES.forEach(([x, z, n, rot], k) => { if (k < p.names.length) { b.add('aldea', n, x, z, { s: S, rot, skip: 'top_fan' }); if (n.includes('windmill')) { const f = part('aldea', n, 'building_windmill_top_fan_yellow'), hub = new T.Group(); hub.position.set(x, 0, z); hub.rotation.y = rot; hub.scale.setScalar(S); f.mesh.position.copy(f.at); f.mesh.castShadow = true; hub.add(f.mesh); group.add(hub); spin = f.mesh; } } else b.add('aldea', k % 2 ? 'building_stage_A' : 'building_stage_B', x, z, { s: S * 0.8, rot }); });
  b.add('aldea', 'building_well_blue', 0, 0, { s: 4 });
  // Montañas al norte y oeste (el río nace en ellas), mar al sur.
  const peaks = ['mountain_A', 'mountain_B', 'mountain_C', 'mountain_B_grass_trees', 'mountain_C_grass_trees', 'mountain_A_grass'];
  for (let k = 0; k < 9; k++) { const x = -30 + k * 7.4; if (Math.abs(x - river(-20)) < 3.5) continue; b.add('aldea', peaks[r.int(3)], x, -25 - r.next() * 4, { s: 6.5 + r.next() * 2.5, rot: r.int(6) }); }
  for (const [x, z, k, s] of [[-7, -17.6, 3, 4], [-15, -17, 5, 4.6], [6.6, -18, 4, 3.9], [19, -17, 3, 4.6], [-23, -9, 0, 5.4], [-24, 1, 4, 5], [-24, 11, 5, 4.6], [25, -9, 1, 5.4], [26, 2, 3, 5]] as const) b.add('aldea', peaks[k], x, z, { s, rot: r.int(6), tint: k > 2 ? 0xa8e08c : 0xffffff });
  b.add('aldea', 'building_castle_red', -16, -21, { s: 3.4, y: 3, rot: 0.4, tint: p.flags.ending === 1 ? 0xffffff : p.flags.ending === 2 ? 0xffd890 : 0x8a80a8 });
  for (let k = 0; k < 90; k++) {
    const x = r.range(-22, 24), z = r.range(-15, 15.5); if (Math.abs(x - river(z)) < 2.8 || Math.abs(x) < 15.2 && z > -12.5 || Math.abs(x) < 5 || Math.abs(z + 4) < 2.8 && x > 0 || x < -13 && z < -7 || Math.hypot(x + 17.6, z - 3.6) < 3.6 || Math.hypot(x - 15.6, z + 10) < 3.8) continue;
    b.add('aldea', r.next() < 0.5 ? 'tree_single_A' : 'tree_single_B', x, z, { s: 2.6 + r.next() * 1.4, rot: r.next() * 6 });
  }
  for (const [x, z] of [[-13.8, -4], [8.6, 3], [1.6, -14.2], [-8, -10.6], [-17.4, 8.4], [7.8, 9.2], [-10.4, 13]]) b.add('aldea', r.next() < 0.5 ? 'tree_single_A' : 'tree_single_B', x, z, { s: 3, rot: r.next() * 6 });
  for (let k = 0; k < 26; k++) { const z = r.range(-13, 14), s = r.next() < 0.5 ? -1 : 1; if (Math.abs(z - BRIDGE) < 2.4) continue; b.add('aldea', 'rock_single_' + 'ABCD'[r.int(4)], river(z) + s * r.range(0.1, 0.7), z, { s: 2.2, y: -0.62, rot: r.next() * 6 }); if (k % 2) b.add('aldea', k % 4 === 1 ? 'waterlily_A' : 'waterplant_A', river(z + 1) + r.range(-0.9, 0.9), z + 1, { s: 4, y: -0.42 }); }
  // Cascadas: rocas a los lados y vapor al pie.
  if (layer('relief')) for (const [z, y] of [[-14.7, 0], [-19.2, 1.15]] as const) { for (let k = 0; k < 7; k++) { const s = k % 2 ? 1 : -1; b.add('aldea', 'rock_single_' + 'ABCD'[k % 4], river(z) + s * (1.7 + r.next() * 0.9), z - 0.4 + r.next() * 0.9, { s: 3.6 + r.next() * 2.4, y: y - 0.35 + r.next() * 0.5, rot: r.next() * 6 }); } air.put('smoke', 10, [river(z) - 1.3, river(z) + 1.3, y - 0.4, y - 0.1, z + 0.5, z + 0.9], { life: 2.4, size: 0.85, color: [0xeaf8ff, 0xd8eef8], vel: [0.1, 0.35, 0.3], wander: 0.15 }); }
  // Puente de tablas hacia las Minas.
  const planks = new T.Mesh(new T.BoxGeometry(4.8, 0.22, 2.8), surface({ color: 0x9a6a42, tint: false, kind: 2.4 })); planks.position.set(river(BRIDGE), 0.05, BRIDGE); planks.receiveShadow = true; group.add(planks);
  for (const s of [-1, 1]) for (let k = 0; k < 3; k++) { const q = new T.Mesh(new T.BoxGeometry(0.22, 1, 0.22), planks.material); q.position.set(river(BRIDGE) - 2 + k * 2, 0.5, BRIDGE + s * 1.45); group.add(q); if (k < 2) { const h = new T.Mesh(new T.BoxGeometry(2, 0.14, 0.14), planks.material); h.position.set(river(BRIDGE) - 1 + k * 2, 0.85, BRIDGE + s * 1.45); group.add(h); } }
  // Tres entradas, una por zona. La verja de las Minas se abre al vencer a un jefe de la Cripta.
  if (ZONES.mines.open(p)) for (const s of [-1, 1]) b.add('mazmorra', 'pillar', 17.7 + s * 0.75, -4.3 + s * 1.95, { s: 0.8, tint: 0xc8dcdc });
  else b.add('mazmorra', 'wall_gated', 17.7, -4.3, { rot: -1.2, s: 0.85, tint: 0xc8dcdc });
  b.add('mazmorra', 'wall_doorway', 0, -13.4, { tint: 0xd8ccec }).add('mazmorra', 'pillar_decorated', -2.7, -13.2, { tint: 0xd8ccec }).add('mazmorra', 'pillar_decorated', 2.7, -13.2, { tint: 0xd8ccec }).add('mazmorra', 'wall_broken', -5, -13.8, { tint: 0xcfc4e4 }).add('mazmorra', 'wall_broken', 5, -13.8, { tint: 0xcfc4e4 });
  const dark = new T.Mesh(new T.PlaneGeometry(2.4, 3.4), new T.MeshBasicMaterial({ color: 0x140a22 })); dark.position.set(0, 1.6, -13.95); group.add(dark);
  b.add('aldea', 'building_mine_red', 19, -5, { s: 3.6, rot: -0.9 }).add('aldea', 'fence_wood_straight', 21.6, -3.4, { s: 3.6 });
  const gate3 = ZONES.palace.open(p); if (gate3) { const hole = new T.Mesh(dark.geometry, dark.material); hole.position.set(-15.6, 1.6, -12.3); group.add(hole); }
  if (p.flags.ending) feast(p.flags.ending, group);
  b.add('mazmorra', gate3 ? 'wall_doorway' : 'wall_gated', -15.6, -11.8, { tint: 0xffd9d9 }).add('mazmorra', 'pillar', -18, -11.8, { tint: 0xffd9d9 }).add('mazmorra', 'pillar', -13.2, -11.8, { tint: 0xffd9d9 });
  b.add('aldea', 'weaponrack', -7.4, -3.4, { s: 5 }).add('aldea', 'barrel', 2.4, -4, { s: 5 }).add('aldea', 'barrel', 1.8, -3.4, { s: 5 }).add('aldea', 'crate_A_big', -5.6, 5.4, { s: 5, rot: 0.4 }).add('aldea', 'sack', -5.4, 6.6, { s: 5 }).add('aldea', 'wheelbarrow', -5.4, -4.6, { s: 4, rot: 1 }).add('aldea', 'target', -13, -8, { s: 5 }).add('aldea', 'resource_stone', -12, 13.2, { s: 3.4 }).add('aldea', 'tent', -2.5, 9.2, { s: 5, rot: 0.6 });
  stall(group, b); group.add(gateways(ZONES.forest.open(p), ZONES.ruins.open(p), GATES));
  for (const u of room.uses) mark(u, group, marks);
  for (const w of b.wicks) fire.put(w.x, w.y - 0.03, w.z, 0.2, 0xffa040);
  if (p.build.forge) { const f = glow(0xff7a30, 4, 0.5); f.position.set(-8, 1.4, -3.2); group.add(f); fire.put(-8, 0.75, -3.1, 0.85, 0xff6a20); air.put('ember', 14, [-8.3, -7.7, 1, 1.3, -3.3, -2.9], { life: 2.2, size: 0.08, color: [0xff8a30, 0xffd070], vel: [0.25, 1.2, 0.05], wander: 0.25 }); }
  const lights: Place['lights'] = []; for (const [x, z, s] of POSTS) { lights.push([(x + 0.58 * s) / 0.88, 2.1, z / 0.94, 0xffb860]); const g = glow(0xffb050, 1.9, 0.5); g.position.set(x + 0.58 * s, 2.18, z); group.add(g); }
  { const m = new T.Mesh(join([...POSTS.flatMap(q => post(...q)), ...HOMES.slice(0, p.names.length).flatMap(([x, z, n, rot]) => panes(n, x, z, rot, S)), ...(p.build.tavern ? panes('building_tavern_yellow', SPOTS.tavern.x, SPOTS.tavern.z, 0, S) : [])]), surface({ flat: true })); m.castShadow = m.receiveShadow = true; group.add(reflectable(m)); }
  if (at) { const m = new T.Mesh(join(bunting(at)), surface({ flat: true, both: true })); m.userData.own = true; group.add(m); }
  if (p.flags.ending === 1) fire.put(...FIRE, 1.5, 0xff7a20);
  // Humo de las casas habitadas, hojas que cruzan la plaza y semillas al sol.
  const smoke = (x: number, y: number, z: number, n = 9) => air.put('smoke', n, [x - 0.1, x + 0.1, y, y + 0.2, z - 0.1, z + 0.1], { life: 5.5, size: 1.15, color: [0xe8e4ee, 0xcfcad8], vel: [0.42, 0.62, 0.12], wander: 0.12 });
  if (p.build.forge) smoke(-10.4, 4.6, -6.3, 12); if (p.build.tavern) smoke(5.4, 5, -7.4); HOMES.forEach(([x, z, n], k) => { if (k < p.names.length && n.includes('home')) smoke(x + 0.4, 3.4, z - 0.5, 6); });
  air.put('leaf', 34, [-18, 16, 3, 6.5, -14, 12], { life: 8, size: 0.2, color: [0xa8c850, 0xe0b040, 0xd88a3a], vel: [0.85, -0.55, 0.35], wander: 0.5 }).put('dust', 40, [-17, 18, 0.5, 3.5, -13, 14], { life: 10, size: 0.08, color: [0xfff0c0], vel: [0.25, 0.08, 0.1], wander: 0.6 });
  works(group, p, ROPES); if (hasWork(p, 'cherry')) petals(air);
  if (wellOpen(p)) { const g = glow(0x9fe3ea, 3.2, 0.4); g.position.set(0, 1.5, 0); group.add(g); air.put('ember', 8, [-0.5, 0.5, 0.9, 1.3, -0.5, 0.5], { life: 3, size: 0.12, color: [0x9fe3ea, 0xffe9a8], vel: [0, 0.5, 0], wander: 0.3 }); }
  // Las monedas devueltas bajan al mar hechas luz.
  for (let k = riverLights(p); k > 0; k--) { const z = r.range(-13, 13); air.put('ember', 1, [river(z) - 0.8, river(z) + 0.8, -0.1, 0.35, z, z], { life: 7, size: 0.34, color: [0xffe9a8, 0xffd070, 0xbff2ff], vel: [0, 0.03, 0.22], wander: 0.25 }); }
  group.add(anchors([...POSTS.map(([x, z]): [number, number, number] => [x, z, 0.6]), ...HOMES.map(([x, z]): [number, number, number] => [x, z, 3.1]), [0, 0, 2.1], ...Object.values(SPOTS).map((s): [number, number, number] => [s.x, s.z, (s.hw ?? 2) * 1.75])], 0.05, 0.5));
  group.add(reflectable(b.build()), ground(), water(), fire.build(), air.build(), turf(21, 2600, [-18, 21, -13, 16.5], (x, z, q) => { const s = soil(x, z); if (s.path < 1.45 || s.river < 2.7 || z > s.shore - 2.2 || Math.hypot(x, z) < 3.7) return; return { color: q.next() < 0.5 ? 0x7cbc50 : 0x68a844, h: 0.24 + q.next() * 0.22, flower: q.next() < 0.02 + at * 0.035 ? [0xffe07a, 0xfff4f0, 0xf09ab0][q.int(3)] : undefined }; }));
  // Rayos de tarde entre los árboles del borde y luz que sale de la fragua y la taberna.
  { const rays = new Shafts(); for (const [x, z, w] of [[-13.4, -5, 1.6], [-9.6, 1.6, 1.3], [-16, 7.2, 1.8], [1.2, -11.6, 1.7], [10.2, 3.6, 1.5], [7.4, 8.4, 1.6], [-9.4, 11.6, 1.6], [14, -7.4, 1.8]] as const) rays.put([x - 4.6, 8.2, z + 1.4], [x, 0.05, z], w, 0xffdc98, 0.13); if (p.build.tavern) rays.put([5.6, 1.9, -5.2], [5.7, 0.3, -2.6], 0.9, 0xffc070, 0.16); if (p.build.forge) rays.put([-8, 1.7, -3.6], [-7.7, 0.1, -1.2], 1, 0xff9040, 0.2); group.add(rays.build()); }
  const birds = flock(5, { size: 0.26, colors: [0xf4f0ea, 0x4a4458], y: [6.5, 9], r: [7, 13], speed: 2.6, flap: 9 }), flutter = flock(6, { size: 0.13, colors: [0xffd45e, 0xf09ab0, 0x9ad0ff], y: [0.6, 1.3], r: [0.7, 1.6], speed: 0.9, flap: 16, at: [[-3.4, 5.6], [8.4, 5], [-11, 1], [2.4, -8.6], [-8.6, 9.2], [7.4, -0.6]] }); group.add(birds.g, flutter.g);
  const fishes = shoal(7, { at: v => [river(v), v], from: -13, to: 13.5, wide: 0.75, y: RIVER_Y, skip: v => Math.abs(v - BRIDGE) < 2.2 }); group.add(fishes.mesh);
  const E = p.flags.ending;
  return { group, bg: E === 1 ? 0xffd9b0 : E === 2 ? 0xc4b4ec : sky[0], fog: [at ? 38 : 28, at ? 78 : 62], hemi: [E === 1 ? 0xffeedd : E === 2 ? 0xe8dcff : sky[1], 0x7a8a5a, sky[2]], sun: [E === 1 ? 0xffdca0 : sky[3], sky[4], new T.Vector3(-9, 16, 8)], hero: [0xffffff, 0], lights, marks, sky: [0.3, 1], mirror: () => RIVER_Y, tick: t => { if (spin) spin.rotation.z = t * 0.55 + Math.sin(t * 0.37) * 0.5; birds.move(t); flutter.move(t); fishes.move(t); } };
}
/** Río y mar en una malla: la corriente sigue el cauce, y en la costa las olas entran hacia la arena. */
function water() {
  const high = layer('relief'), strip = new T.PlaneGeometry(1, 1, 16, high ? 170 : 90), p = strip.getAttribute('position'); for (let i = 0; i < p.count; i++) { const z = -5 - p.getY(i) * 46; p.setXYZ(i, river(z) + p.getX(i) * 5.2, high ? source(z) : 0, z); }
  const sea = new T.PlaneGeometry(130, 60, 50, 30).rotateX(-HALF).translate(0, 0, 48); for (const g of [strip, sea]) { g.deleteAttribute('uv'); g.deleteAttribute('normal'); }
  const all = mergeGeometries([strip, sea]); strip.dispose(); sea.dispose();
  const m = new T.Mesh(flowing(all, (x, z) => { const k = Math.max(0, Math.min(1, (z - 14) / 5)), w = Math.abs(x - river(z)), bank = (w - 0.75) / 0.98, coast = (1 - (z - 17) / 5) * Math.min(1, Math.max(0, w / 2 - 0.6)); return [x - river(z), z, Math.max(0, Math.min(1.1, bank * (1 - k) + coast * k + (high ? Math.min(0.9, Math.max(0, source(z) - source(z + 0.3) - 0.03) * 2.6) : 0))), k]; }), waterMat({ deep: 0x1d6f9a, shallow: 0x4fb4c8, foam: 0xf2fbff, sun: [0xfff0c8, -9, 16, -8] }));
  m.position.y = RIVER_Y; m.userData.own = true; return m;
}
/** Qué hay en cada punto de la aldea: distancia al camino, al río y a la costa. */
const PATHS: [number, number, number, number][] = [[0, 0, 0, -13], [0, 0, -7, -1.8], [0, 0, 4, -2], [4, -2.4, 17, -4], [0, 0, 0, 5], [0, 5, -7, 8], [0, 5, 3, 9.5], [-7, -1.8, -15.6, -10], [-7, 0.6, -12.6, 1.8], [-12.6, 1.8, -17.6, 3.6], [15.4, -4, 15.6, -10], [-5, 8.6, -5, 12]];
function soil(x: number, z: number) { let path = 9; for (const [x1, z1, x2, z2] of PATHS) { const dx = x2 - x1, dz = z2 - z1, k = Math.max(0, Math.min(1, ((x - x1) * dx + (z - z1) * dz) / (dx * dx + dz * dz))); path = Math.min(path, Math.hypot(x - x1 - dx * k, z - z1 - dz * k)); } return { path, river: Math.abs(x - river(z)), shore: 17.5 + Math.sin(x * 0.4) * 0.7 }; }
/** Altura del suelo de la aldea en cualquier punto: la misma malla que se ve, para que nadie flote ni se hunda al vadear. */
const GX = 210, GZ = 120, heights = new Float32Array((GX + 1) * (GZ + 1));
/** Qué suena al pisar aquí: tablas del puente, arena, camino o hierba. */
export function footing(x: number, z: number): 'plank' | 'sand' | 'earth' | 'grass' { if (Math.abs(z - BRIDGE) < 1.5 && Math.abs(x - river(BRIDGE)) < 2.45) return 'plank'; const s = soil(x, z); return z > s.shore - 3 ? 'sand' : s.path < 1.3 || Math.hypot(x, z) < 3.4 ? 'earth' : 'grass'; }
export function groundAt(x: number, z: number) {
  if (Math.abs(z - BRIDGE) < 1.5 && Math.abs(x - river(BRIDGE)) < 2.45) return 0.14; const u = Math.max(0, Math.min(GX - 0.001, (x + 42) / 84 * GX)), v = Math.max(0, Math.min(GZ - 0.001, (z + 44) / 72 * GZ)), i = Math.floor(u), k = Math.floor(v), a = u - i, b = v - k, at = (p: number, q: number) => heights[(k + q) * (GX + 1) + i + p];
  return (at(0, 0) * (1 - a) + at(1, 0) * a) * (1 - b) + (at(0, 1) * (1 - a) + at(1, 1) * a) * b;
}
/** Altura del agua del río y del mar. */
export const RIVER_Y = -0.5;
function ground() {
  const g = new T.PlaneGeometry(84, 72, GX, GZ); g.rotateX(-HALF); g.translate(0, 0, -8); const a = g.getAttribute('position'), col = new Float32Array(a.count * 3), c = new T.Color(), r = new Rng(12), high = layer('relief');
  for (let i = 0; i < a.count; i++) {
    const x = a.getX(i), z = a.getZ(i), { path, river: w, shore } = soil(x, z); let y = 0;
    y = bed(w); if (z > shore) y = Math.min(y, -(z - shore) * 0.35); if (high) { const near = Math.max(0, Math.min(1, (w - 2.2) / 5)); y += source(z) * (1 - near) + hill(x, z) * near * Math.min(1, Math.max(0, (shore - z) / 6)); } a.setY(i, y); heights[i] = y;
    // Distancias, no colores: el material mezcla hierba, camino y arena con bordes naturales.
    c.setRGB(Math.min(path - 1.05, Math.hypot(x, z) - 3.2) * 0.9, Math.min(w - 2.3, shore - 2 - z) * 0.9, 0.96 + r.next() * 0.06); c.toArray(col, i * 3);
  }
  g.setAttribute('color', new T.BufferAttribute(col, 3)); g.computeVertexNormals(); const m = new T.Mesh(g, surface({ soil: [0x8ac25a, 0x62a046, 0xd9b681, 0xc09a66, 0xe6d29c] })); m.receiveShadow = true; m.userData.own = true; return m;
}
export const lostById = (id: string) => LOST.find(l => l.id === id)!;
