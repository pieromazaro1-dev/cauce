/** Exteriores entre la aldea y cada mazmorra. De este trazado salen los límites, los choques, el dibujo y el mapa. Sin gráficos. */
import { Rng } from './rng';
import type { Profile } from './profile';
import type { Room } from './room';
import type { Who } from './story';
import { ZONES, danger, type RunState, type ZoneId } from './run';

type Tx = [string, string];
export type Pt = [x: number, z: number];
/** `safe`: sin peligro, con descanso. `risk`: se esquiva, con cofre. `cut`: recto y cerrado hasta abrirlo desde el otro lado. */
export type WayId = 'safe' | 'risk' | 'cut';
export type SpotId = 'rest' | 'tale' | 'cache' | 'bar';
export interface Region {
  hw: number; hd: number;
  /** Sitio del centro respecto al centro de la aldea: con él se dibuja el mapa. */
  at: Pt;
  start: Pt; gate: Pt;
  ways: Record<WayId, { name: Tx; w: number; pts: Pt[] }>;
  spots: Record<SpotId, { at: Pt; name: Tx }>;
  /** Quien vive en este camino, a un paso de la salida. */
  guide: { who: Who; at: Pt };
  /** Lo que atraviesa el atajo cerrado. */
  bar: Pt;
  /** Tramo del camino peligroso donde algo cae: parte del recorrido, de 0 a 1. */
  bite: [from: number, to: number];
}
export const REGIONS: Record<ZoneId, Region> = {
  crypt: {
    hw: 16, hd: 27, at: [0, -43], start: [0, 24], gate: [0, -24],
    ways: {
      safe: { name: ['Vereda de las lápidas', 'Gravestone lane'], w: 2, pts: [[0, 24], [-7, 19], [-11.5, 12], [-5.5, 7], [-6, 0], [-12, -5], [-11, -13], [-6, -18], [0, -24]] },
      risk: { name: ['Ladera quebrada', 'Broken slope'], w: 2.1, pts: [[0, 24], [6.5, 18], [12, 12.5], [10, 5], [5.5, 0], [7, -7], [12, -12], [7.5, -19], [0, -24]] },
      cut: { name: ['Escalera vieja', 'Old stairway'], w: 1.5, pts: [[0, 24], [0.5, 10], [0, -6], [0, -24]] },
    },
    spots: { rest: { at: [-12.2, 11.6], name: ['Pila del camposanto', 'Graveyard font'] }, tale: { at: [-12.8, -5.4], name: ['Tumba sin nombre', 'Nameless grave'] }, cache: { at: [12.8, 12.6], name: ['Arca de los sepultureros', 'Gravediggers\' ark'] }, bar: { at: [0, -14.8], name: ['Reja atrancada', 'Jammed grate'] } },
    guide: { who: 'petra', at: [4.6, 25.2] }, bar: [0, -11.6], bite: [0.14, 0.86],
  },
  mines: {
    hw: 28, hd: 15, at: [48, -3], start: [-25, -1], gate: [25, 1],
    ways: {
      safe: { name: ['Camino de los juncos', 'Reed road'], w: 2, pts: [[-25, -1], [-21, -8], [-13, -11], [-8, -6.2], [0, -6.2], [4, -11], [12, -11.5], [16.5, -6.5], [25, 1]] },
      risk: { name: ['Orilla de los cascotes', 'Rubble shore'], w: 2.1, pts: [[-25, -1], [-20, 6.5], [-12, 11], [-5, 10.5], [-1, 6], [7, 6.2], [11, 11], [19, 9], [25, 1]] },
      cut: { name: ['Raíl abandonado', 'Abandoned rail'], w: 1.5, pts: [[-25, -1], [-10, -0.4], [8, 0], [25, 1]] },
    },
    spots: { rest: { at: [-13, -11.9], name: ['Manantial claro', 'Clear spring'] }, tale: { at: [8, -12.4], name: ['Campamento minero', 'Miners\' camp'] }, cache: { at: [-8.5, 11.9], name: ['Vagoneta volcada', 'Tipped cart'] }, bar: { at: [16.6, 0.5], name: ['Viga cruzada', 'Crossed beam'] } },
    guide: { who: 'salina', at: [-20.4, 1.7] }, bar: [13.4, 0.3], bite: [0.14, 0.86],
  },
  ruins: {
    hw: 28, hd: 15, at: [50, -37], start: [-25, 9], gate: [25, -9],
    ways: {
      safe: { name: ['Calzada de los escribas', 'Scribes\' causeway'], w: 2, pts: [[-25, 9], [-17, 12], [-9, 11.2], [-4, 6.6], [3, 8], [10, 12], [18, 9.5], [23, 3], [22, -3], [25, -9]] },
      risk: { name: ['Patio de las columnas', 'Court of columns'], w: 2.1, pts: [[-25, 9], [-23.5, 1], [-17, -5], [-9, -4.5], [-5, -10], [4, -12], [10, -9], [17, -12.3], [25, -9]] },
      cut: { name: ['Grieta del muro', 'Gap in the wall'], w: 1.5, pts: [[-25, 9], [-8, 2], [8, -2.4], [25, -9]] },
    },
    spots: { rest: { at: [-9, 12], name: ['Aljibe', 'Cistern'] }, tale: { at: [18.8, 10.2], name: ['Mesa del copista', 'Copyist\'s desk'] }, cache: { at: [4, -12.6], name: ['Arca del Archivo', 'Archive ark'] }, bar: { at: [16.6, -5.7], name: ['Losa caída', 'Fallen slab'] } },
    guide: { who: 'cosme', at: [-18.5, 8.8] }, bar: [13.6, -4.6], bite: [0.14, 0.86],
  },
  palace: {
    hw: 28, hd: 15, at: [-50, -37], start: [25, 9], gate: [-25, -9],
    ways: {
      safe: { name: ['Paso de los peregrinos', 'Pilgrims\' pass'], w: 2, pts: [[25, 9], [22.5, 1], [15, -3.5], [9, -9], [1, -11], [-5, -7], [-12, -10.5], [-19, -12.3], [-25, -9]] },
      risk: { name: ['Garganta de los aludes', 'Avalanche gorge'], w: 2.1, pts: [[25, 9], [17, 12], [10, 10.4], [4, 6.2], [-3, 7.2], [-9, 11.2], [-17, 10], [-22.5, 3], [-25, -9]] },
      cut: { name: ['Puente de hielo', 'Ice bridge'], w: 1.5, pts: [[25, 9], [9, 2.4], [-8, -1.8], [-25, -9]] },
    },
    spots: { rest: { at: [9, -9.9], name: ['Refugio del paso', 'Pass shelter'] }, tale: { at: [-12, -11.4], name: ['Estatua sin corona', 'Crownless statue'] }, cache: { at: [-9, 12.1], name: ['Arcón del recaudador', 'Tax collector\'s chest'] }, bar: { at: [-16.4, -5.3], name: ['Carámbanos', 'Icicles'] } },
    guide: { who: 'nevia', at: [18.5, 8.8] }, bar: [-13.4, -4], bite: [0.14, 0.86],
  },
  forest: {
    hw: 28, hd: 15, at: [-48, 2], start: [25, 2], gate: [-25, -1],
    ways: {
      safe: { name: ['Camino del arroyo', 'Brook road'], w: 2, pts: [[25, 2], [22, 9], [14, 11.5], [10, 6.5], [3, 6.5], [0, 11.5], [-9, 12], [-13, 7], [-20, 7], [-25, -1]] },
      risk: { name: ['Senda de las zarzas', 'Bramble track'], w: 2.1, pts: [[25, 2], [21, -4.5], [14, -11.5], [5, -11], [1, -6], [-7, -6.5], [-10, -11.5], [-18, -11], [-25, -1]] },
      cut: { name: ['Atajo de los leñadores', 'Woodcutters\' cut'], w: 1.5, pts: [[25, 2], [12, 0.8], [-4, 0.4], [-25, -1]] },
    },
    spots: { rest: { at: [14, 12.2], name: ['Fuente del arroyo', 'Brook spring'] }, tale: { at: [-9, 12.6], name: ['Cabaña de leñadores', 'Woodcutters\' hut'] }, cache: { at: [5, -11.8], name: ['Cofre entre zarzas', 'Chest in the brambles'] }, bar: { at: [-16.5, -0.6], name: ['Tronco caído', 'Fallen trunk'] } },
    guide: { who: 'fresno', at: [21.5, 4] }, bar: [-13.4, 0], bite: [0.14, 0.86],
  },
};
export const WAYS: WayId[] = ['safe', 'risk', 'cut'];
const seg = (x: number, z: number, a: Pt, b: Pt) => { const dx = b[0] - a[0], dz = b[1] - a[1], k = Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz))); return [Math.hypot(x - a[0] - dx * k, z - a[1] - dz * k), k] as const; };
export const span = (pts: Pt[]) => pts.slice(1).reduce((n, b, k) => n + Math.hypot(b[0] - pts[k][0], b[1] - pts[k][1]), 0);
/** Distancia al eje de un camino y qué parte de él se ha andado. */
export function along(pts: Pt[], x: number, z: number): [far: number, done: number] {
  let far = 1e9, done = 0, was = 0; const all = span(pts);
  for (let k = 1; k < pts.length; k++) { const [d, t] = seg(x, z, pts[k - 1], pts[k]), l = Math.hypot(pts[k][0] - pts[k - 1][0], pts[k][1] - pts[k - 1][1]); if (d < far) { far = d; done = (was + l * t) / all; } was += l; }
  return [far, done];
}
/** Cuánto se sale de lo andable: negativo dentro, positivo en el monte. */
export function edge(g: Region, x: number, z: number) {
  let d = Math.min(Math.hypot(x - g.start[0], z - g.start[1]), Math.hypot(x - g.gate[0], z - g.gate[1])) - 3.2;
  for (const w of WAYS) d = Math.min(d, along(g.ways[w].pts, x, z)[0] - g.ways[w].w);
  d = Math.min(d, Math.hypot(x - g.guide.at[0], z - g.guide.at[1]) - 1.5);
  for (const s of Object.values(g.spots)) d = Math.min(d, Math.hypot(x - s.at[0], z - s.at[1]) - 2.9);
  return d;
}
/** Distancia al centro del camino más cercano. */
export const trod = (g: Region, x: number, z: number) => Math.min(...WAYS.map(w => along(g.ways[w].pts, x, z)[0]));
export const cutOpen = (p: Profile, z: ZoneId) => !!p.flags[`cut_${z}`];
/** Ya se ha estado: se puede ir directo desde la puerta o desde el mapa. */
export const known = (p: Profile, z: ZoneId) => z === 'crypt' || !!p.zones[z]?.runs || !!p.flags[`seen_${z}`];

/** Lo que se lleva de un paseo a la bajada. Se pierde o se gana con ella. */
export interface Trip { zone: ZoneId; hp: number; coins: number; mats: number; potions: number; boons: number; taken: SpotId[] }
export const newTrip = (zone: ZoneId): Trip => ({ zone, hp: 1, coins: 0, mats: 0, potions: 0, boons: 0, taken: [] });
export const OFFER = 30;
export const cacheOf = (p: Profile, z: ZoneId) => ({ coins: Math.min(30, 14 + 2 * danger(p, z)), mats: 2, home: 6 });
const MAT: Record<ZoneId, 'iron' | 'cloth' | 'essence' | 'silver'> = { crypt: 'iron', forest: 'cloth', mines: 'iron', ruins: 'essence', palace: 'essence' };
export const matOf = (z: ZoneId) => MAT[z];
export function pack(run: RunState, t: Trip) { run.hp = Math.max(1, Math.round(run.hp * t.hp)); run.coins += t.coins; const k = MAT[t.zone]; run[k] = (run[k] ?? 0) + t.mats; return run; }

/** Cada cuánto cae algo, con cuánto aviso, y qué parte de la vida quita. Nunca baja de `FLOOR`. */
export const BITE = { every: 1.7, warn: 0.95, r: 1.7, dmg: 0.1 }, FLOOR = 0.3;
export function regionRules(room: Room, p: Profile, zone: ZoneId, trip: Trip, from: 'home' | 'gate' = 'home') {
  const g = REGIONS[zone]; room.region = zone; room.hw = g.hw; room.hd = g.hd; room.obstacles.length = 0; room.uses.length = 0;
  // Se entra mirando hacia dentro, unos pasos más allá de la puerta.
  const end = from === 'home' ? g.start : g.gate, q = g.ways.cut.pts, to = from === 'home' ? q[1] : q[q.length - 2], a = Math.atan2(to[0] - end[0], to[1] - end[1]); room.hero.x = end[0] + Math.sin(a) * 2.4; room.hero.z = end[1] + Math.cos(a) * 2.4; room.hero.face = a; room.hero.hp = Math.round(room.st.maxHp * trip.hp);
  room.wall = (a, b) => edge(g, a, b);
  room.addUse('road', ...g.start, 1.7); room.addUse(ZONES[zone].open(p) ? 'crypt' : 'closed', ...g.gate, 2, { ref: zone });
  for (const id of ['rest', 'tale', 'cache'] as const) { const u = room.addUse('spot', ...g.spots[id].at, 1.7, { ref: id }); if (trip.taken.includes(id)) u.used = true; room.obstacles.push({ x: u.x, z: u.z, r: 0.7 }); }
  if (!cutOpen(p, zone)) { room.addUse('spot', ...g.spots.bar.at, 1.8, { ref: 'bar' }); room.obstacles.push({ x: g.bar[0], z: g.bar[1], r: g.ways.cut.w + 0.4 }); }
  room.addUse('npc', ...g.guide.at, 1.7, { ref: g.guide.who }); room.obstacles.push({ x: g.guide.at[0], z: g.guide.at[1], r: 0.5 });
  // Un cartel por camino, a unos pasos de la salida: se elige sabiendo qué hay.
  for (const w of WAYS) { const q = g.ways[w].pts, a = q[0], b = q[1], l = Math.hypot(b[0] - a[0], b[1] - a[1]), k = (w === 'cut' ? 7 : 6) / l; room.addUse('sign', a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, -9, { ref: w }); }
  let next = BITE.every; const r = new Rng(p.runs + 11);
  room.folk = dt => {
    const h = room.hero, [far, done] = along(g.ways.risk.pts, h.x, h.z), here = far < g.ways.risk.w + 0.5 && done > g.bite[0] && done < g.bite[1]; trip.hp = Math.max(FLOOR, h.hp / room.st.maxHp);
    if (!here) { next = Math.max(next, 0.7); return; } if ((next -= dt) > 0) return; next = BITE.every * r.range(0.85, 1.25);
    const a = h.face, k = h.moving > 0.2 ? room.st.speed * BITE.warn * r.range(0.55, 1) : 0; room.zone(h.x + Math.sin(a) * k, h.z + Math.cos(a) * k, BITE.r, BITE.warn, room.st.maxHp * BITE.dmg, -1);
  };
}
