/** Dónde está cada cosa de la aldea y por dónde se puede andar. Sin gráficos. */
import type { Building, Profile } from './profile';
import type { Room } from './room';
import { ORDER, ZONES, type ZoneId } from './run';

export const river = (z: number) => 11.5 + Math.sin(z * 0.22) * 1.6;
export const BRIDGE = -3.5;
export const SPOTS: Record<Building, { x: number; z: number; piece: string; sx: number; sz: number; /** Medio ancho y medio fondo si no son los de siempre. */ hw?: number; hd?: number }> = {
  forge: { x: -9.5, z: -5.5, piece: 'building_blacksmith_red', sx: -10.4, sz: -1.3 }, tavern: { x: 5.6, z: -6.5, piece: 'building_tavern_yellow', sx: 7.2, sz: -2.4 }, church: { x: -9.5, z: 4.6, piece: 'building_market_green', sx: -11, sz: 8.6 },
  tower: { x: -14.9, z: 10.9, piece: 'building_tower_A_red', sx: -12.7, sz: 11.4, hw: 1.6, hd: 1.6 }, chapel: { x: -6.9, z: 12.8, piece: 'building_church_blue', sx: -4.1, sz: 12.2, hw: 1.9, hd: 1.7 },
  // El mercado no es un edificio: es otro mostrador junto al de Olmo.
  market: { x: -4.4, z: -10.2, piece: '', sx: -1.7, sz: -6.6, hw: 1.5, hd: 0.7 },
};
export const PEOPLE = { brasa: [-6.8, -1.6], tomo: [4, -2.4], agata: [-6.4, 8], debt: [3, -9.6], lope: [7.6, 0.4], iria: [-14.4, 6.6], teo: [-3, 13.4] } as const;
export const HOMES: [number, number, string, number][] = [[4.6, 6.2, 'building_home_A_red', 0], [-14.6, -0.6, 'building_home_B_blue', 0.5], [0, 11.6, 'building_home_A_yellow', 3.14], [16.6, 5, 'building_home_B_green', -0.6], [6.6, 11.5, 'building_windmill_yellow', -0.4]];
export const FOLK: [number, number][] = [[1.8, 7], [-12, 1.8], [2.6, 10.6], [-2.8, 3], [3.2, 2]];

/** Hoguera del libro o pedestal de la corona, tras el final. */
export const FEAST: [number, number] = [-3, -1.2];
/** Ferrán vuelve con su hermano cuando cae el Rey. */
const BROTHER: [number, number] = [5.6, 2.2];

/** Puerta de cada zona. La de la Cripta está al fondo del camino central. */
export const GATES: Record<ZoneId, [number, number]> = { crypt: [0, -12.2], forest: [-16.6, 3.6], mines: [16.4, -4], ruins: [15.4, -9.4], palace: [-15.6, -10.2] };
/** Puesto de Olmo: figura y mostrador. */
export const STALL: [number, number] = [-3.6, -6.2];

export function villageRules(room: Room, p: Profile) {
  room.hw = 18.5; room.hd = 14.5; room.hero.x = 0; room.hero.z = 4.2; room.obstacles.length = 0; room.uses.length = 0;
  const box = (x: number, z: number, hw: number, hd: number) => room.obstacles.push({ x, z, hw, hd });
  for (const [b, s] of Object.entries(SPOTS)) if (s.piece || p.build[b as Building]) box(s.x, s.z, s.hw ?? 2.7, s.hd ?? 2.4);
  HOMES.forEach(([x, z], k) => { if (k < p.names.length) box(x, z, 1.8, 1.9); });
  box(-12, -13.6, 8.6, 2.4); box(10.6, -13.6, 7.6, 2.4); room.obstacles.push({ x: 0, z: 0, r: 1.5 });
  // Más ancho que el agua dibujada: la orilla empieza a hundirse a 2,5 del centro.
  for (let z = -14; z < 16; z += 0.5) if (Math.abs(z - BRIDGE) > 1.6) box(river(z), z, 2.3, 0.3);
  for (const s of [-1, 1]) box(river(BRIDGE), BRIDGE + s * 1.75, 2.4, 0.25);
  for (const [who, [x, z]] of Object.entries(PEOPLE)) { if (who === 'debt' && !p.deaths && !p.flags.ending || who === 'lope' && !p.flags.metLope || who === 'iria' && !p.flags.metIria || who === 'teo' && !p.flags.metTeo) continue; room.addUse('npc', x, z, 2, { ref: who }); room.obstacles.push({ x, z, r: 0.5 }); }
  room.addUse('shop', ...STALL, 2); room.obstacles.push({ x: STALL[0], z: STALL[1], r: 0.5 }, { x: STALL[0] - 0.1, z: STALL[1] - 1.7, hw: 1.5, hd: 0.8 });
  p.names.forEach((n, k) => { if (FOLK[k]) room.addUse('npc', FOLK[k][0], FOLK[k][1], 1.6, { ref: 'lost:' + n }); });
  for (const [b, s] of Object.entries(SPOTS)) if (!p.build[b as Building]) room.addUse('site', s.sx, s.sz, 1.5, { ref: b });
  for (const z of ORDER) room.addUse(ZONES[z].open(p) ? 'crypt' : 'closed', ...GATES[z], 2, { ref: z });
  if (p.flags.ending) { room.addUse('npc', ...BROTHER, 2, { ref: 'brother' }); room.obstacles.push({ x: BROTHER[0], z: BROTHER[1], r: 0.5 }, { x: FEAST[0], z: FEAST[1], r: 0.75 }); }
}
