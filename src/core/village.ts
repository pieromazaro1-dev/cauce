/** Dónde está cada cosa de la aldea y por dónde se puede andar. Sin gráficos. */
import { hasWork, wellOpen } from './works';
import { Rng } from './rng';
import { Noise } from './noise';
import type { Building, Profile } from './profile';
import type { Obstacle, Room } from './room';
import type { Hour } from './today';
import { ORDER, ZONES, type ZoneId } from './run';

export const river = (z: number) => 11.5 + Math.sin(z * 0.22) * 1.6;
export const BRIDGE = -3.5;
/** Cuánto sube el cauce al norte de la aldea: dos cascadas y un remanso. Hacia el mar nunca vuelve a subir. */
export const source = (z: number) => { const s = (a: number, b: number) => { const k = Math.max(0, Math.min(1, (a - z) / (a - b))); return k * k * (3 - 2 * k); }; return 1.15 * s(-14.4, -15.3) + 1.5 * s(-18.8, -19.8) + 0.05 * Math.max(0, -15 - z); };
const HILLS = new Noise(77);
/** Colinas fuera de donde se anda. Dentro, cero: el paso y los choques no cambian. */
export const hill = (x: number, z: number) => { const out = Math.max(-x - 19.8, x - 21.5, -z - 14.8); if (out <= 0) return 0; const k = Math.min(1, out / 6); return k * k * (3 - 2 * k) * (0.4 + 3 * HILLS.sum(x * 0.13, z * 0.13)); };
/** Fondo del río según lo lejos que se esté del centro: orilla suave, un escalón donde se hace pie y el cauce hondo. */
export const bed = (w: number) => w > 2.15 ? 0 : w > 1.75 ? -0.52 * (2.15 - w) / 0.4 : w > 1.1 ? -0.52 - 0.2 * (1.75 - w) / 0.65 : -0.72 - 0.5 * Math.min(1, (1.1 - w) / 0.3);
/** Hasta dónde se puede entrar: con el agua por los tobillos. */
const DEEP = 0.75;
export const SPOTS: Record<Building, { x: number; z: number; piece: string; sx: number; sz: number; /** Medio ancho y medio fondo si no son los de siempre. */ hw?: number; hd?: number }> = {
  forge: { x: -9.5, z: -5.5, piece: 'building_blacksmith_red', sx: -10.4, sz: -1.3 }, tavern: { x: 5.6, z: -6.5, piece: 'building_tavern_yellow', sx: 7.2, sz: -2.4 }, church: { x: -9.5, z: 4.6, piece: 'building_market_green', sx: -11, sz: 8.6 },
  tower: { x: -14.9, z: 10.9, piece: 'building_tower_A_red', sx: -12.7, sz: 11.4, hw: 1.6, hd: 1.6 }, chapel: { x: -6.9, z: 12.8, piece: 'building_church_blue', sx: -4.1, sz: 12.2, hw: 1.9, hd: 1.7 },
  // El mercado no es un edificio: es otro mostrador junto al de Olmo.
  market: { x: -4.4, z: -10.2, piece: '', sx: -1.7, sz: -6.6, hw: 1.5, hd: 0.7 },
};
export const PEOPLE = { brasa: [-6.8, -1.6], tomo: [4, -2.4], agata: [-6.4, 8], debt: [3, -9.6], lope: [7.6, 0.4], iria: [-14.4, 6.6], teo: [-3, 13.4] } as const;
export const HOMES: [number, number, string, number][] = [[4.6, 6.2, 'building_home_A_red', 0], [-14.6, -0.6, 'building_home_B_blue', 0.5], [0, 11.6, 'building_home_A_yellow', 3.14], [16.6, 5, 'building_home_B_green', -0.6], [6.6, 11.5, 'building_windmill_yellow', -0.4]];
export const FOLK: [number, number][] = [[1.8, 7], [-12, 1.8], [2.6, 10.6], [-2.8, 3], [3.2, 2]];

/** Paseo de cada vecino: va y vuelve por sus puntos, con paradas. Empieza donde dice FOLK. */
export const WALKS: [number, number][][] = [[[1.8, 3.6], [-1.6, 4.6], [-1.4, 7]], [[-9, 1.2], [-5, 0.6]], [[3.4, 13.8], [2.3, 9.2]], [[-4.8, -0.6], [-4.4, -3.2], [-2.4, -3.8]], [[4.4, 3.2], [6.5, 3.2]]];
/** Rutinas: por la mañana al río y al molino; de día, los paseos de siempre; al caer la tarde, alrededor de la fuente; de noche, cerca de casa. */
const HOURS: Partial<Record<Hour, { at: [number, number][]; walks: [number, number][][] }>> = {
  morning: { at: [[1.8, 7], [-12, 1.8], [8.4, 9], [8.6, 3.4], [8.2, 5.8]], walks: [[[1.8, 3.6], [4.4, 3.4]], [[-9, 1.2], [-5, 0.6]], [[8.7, 6.8]], [[8.4, 1.4]], [[8.7, 4.4]]] },
  evening: { at: [[1.9, 2], [-2.1, 1.9], [2.5, -0.5], [-2.7, 0.3], [0.2, 2.7]], walks: [[[2.4, 1.2]], [[-2.6, 1.4]], [[2.6, -1.1]], [[-2.8, 0.9]], [[-0.7, 2.9]]] },
  night: { at: [[2.4, 6.6], [-12, 1.8], [2.6, 10.6], [-2.8, 3], [3.2, 2]], walks: [[[2.4, 7.6]], [[-13.2, 1.6]], [[2.6, 9.8]], [[-2, 3.4]], [[3.6, 2.6]]] },
};
/** Tras una victoria salen a recibirte al pie del camino; si caíste, esperan junto a la puerta de la Cripta. */
const MOOD = { won: [[-1.9, 3], [1.9, 3], [-2.6, 5], [2.6, 5], [0, 6.6]], died: [[-1.7, -9], [1.7, -9], [-2.2, -7.4], [2.2, -7.4], [1.4, -5.8]] } as const;
/** Quien no trabaja en un puesto cambia de sitio al atardecer. */
const DUSK: Partial<Record<string, [number, number]>> = { tomo: [3, 0.9], lope: [6.6, 1.8], teo: [-2.2, 12.2] };
/** Mueve a los vecinos rescatados. Se paran a mirar a quien se acerca. */
function routines(room: Room, hour: Hour, mood?: 'won' | 'died') {
  const plan = HOURS[hour];
  const all = room.uses.filter(u => u.kind === 'npc' && u.ref!.startsWith('lost:')).map((u, k) => ({ u, path: mood ? [[u.x, u.z], [u.x, u.z + 0.9]] as [number, number][] : plan ? [plan.at[k], ...plan.walks[k]] : [FOLK[k], ...WALKS[k]], at: 0, dir: 1, wait: (mood ? 14 : 1) + k * 1.7, speed: 0.85 + k * 0.09, r: new Rng(k + 3) }));
  return (dt: number) => { for (const w of all) {
    if (Math.hypot(room.hero.x - w.u.x, room.hero.z - w.u.z) < 2.4) { w.wait = Math.max(w.wait, 0.8); continue; } if ((w.wait -= dt) > 0) continue;
    const [x, z] = w.path[w.at + w.dir], dx = x - w.u.x, dz = z - w.u.z, d = Math.hypot(dx, dz), step = w.speed * dt;
    if (d > step) { w.u.x += dx / d * step; w.u.z += dz / d * step; continue; } w.u.x = x; w.u.z = z; w.at += w.dir; if (w.at === 0 || w.at === w.path.length - 1) w.dir *= -1; w.wait = w.r.range(1.5, 5);
  } };
}

/** Hoguera del libro o pedestal de la corona, tras el final. */
export const FEAST: [number, number] = [-3, -1.2];
/** Ferrán vuelve con su hermano cuando cae el Rey. */
const BROTHER: [number, number] = [5.6, 2.2];

/** Tierra firme: ni cauce ni puente. */
export const bridgeFree = (x: number, z: number) => Math.abs(x - river(z)) > 2.6;
/** Puerta de cada zona. La de la Cripta está al fondo del camino central. */
export const GATES: Record<ZoneId, [number, number]> = { crypt: [0, -12.2], forest: [-16.6, 3.6], mines: [16.4, -4], ruins: [15.4, -9.4], palace: [-15.6, -10.2] };
/** Lo que no se atraviesa en cada entrada: hoja, marco y muro de al lado. Sigue a lo que pintan `places.ts` y `gateways()`. */
const SHUT: Record<ZoneId, (open: boolean) => Obstacle[]> = {
  crypt: () => [{ x: 0, z: -13.9, hw: 3.6, hd: 1 }, ...[-2.7, 2.7].map(x => ({ x, z: -13.1, hw: 1.1, hd: 0.85 }))],
  forest: () => [{ x: -18.5, z: 3.6, hw: 1, hd: 2.3 }],
  // La verja está girada: cinco escalones siguen su línea. Rectos, para frenar en seco y no resbalar fuera del alcance de entrar.
  mines: () => [{ x: 18, z: -6.95, hw: 0.8, hd: 0.75 }, ...Array.from({ length: 5 }, (_, k) => ({ x: 17.46 + k * 0.3, z: -5.8 + k * 0.78, hw: 0.9, hd: 0.4 }))],
  // Cerradas, los matorrales salen más que las columnas.
  ruins: open => [{ x: 15.9, z: -11.4, hw: 2.9, hd: open ? 1.05 : 1.6 }],
  palace: () => [{ x: -15.6, z: -12.3, hw: 3.2, hd: 1.1 }],
};
/** Arco dorado, camino de la Cripta: medio ancho y sitio. */
export const ARCH: [number, number] = [2.2, -8.6];
/** Puesto de Olmo: figura y mostrador. */
export const STALL: [number, number] = [-3.6, -6.2];

/** `fresh`: se acaba de volver de abajo y la aldea lo nota. */
export function villageRules(room: Room, p: Profile, hour: Hour = 'day', fresh = false) {
  const mood = fresh && p.last ? p.last.died ? 'died' : p.last.won ? 'won' : undefined : undefined, late = hour === 'evening' || hour === 'night';
  room.hw = 18.5; room.hd = 14.5; room.hero.x = 0; room.hero.z = 4.2; room.obstacles.length = 0; room.uses.length = 0;
  const box = (x: number, z: number, hw: number, hd: number) => room.obstacles.push({ x, z, hw, hd });
  for (const [b, s] of Object.entries(SPOTS)) if (s.piece || p.build[b as Building]) box(s.x, s.z, s.hw ?? 2.7, s.hd ?? 2.4);
  HOMES.forEach(([x, z], k) => { if (k < p.names.length) box(x, z, 1.8, 1.9); });
  box(-12, -13.6, 8.6, 2.4); box(10.6, -13.6, 7.6, 2.4); room.obstacles.push({ x: 0, z: 0, r: 1.5 });
  // Solo cierra el cauce hondo: en la orilla se hace pie y se mojan los pies.
  for (let z = -14; z < 16; z += 0.5) if (Math.abs(z - BRIDGE) > 1.6) box(river(z), z, DEEP, 0.3);
  for (const s of [-1, 1]) box(river(BRIDGE), BRIDGE + s * 1.75, 2.4, 0.25);
  for (const [who, spot] of Object.entries(PEOPLE)) { const [x, z] = late && DUSK[who] || spot; if (who === 'debt' && !p.deaths && !p.flags.ending || who === 'lope' && !p.flags.metLope || who === 'iria' && !p.flags.metIria || who === 'teo' && !p.flags.metTeo) continue; room.addUse('npc', x, z, 2, { ref: who }); room.obstacles.push({ x, z, r: 0.5 }); }
  if (wellOpen(p)) room.addUse('well', 0, 0, 2.4); if (hasWork(p, 'arch')) for (const s of [-1, 1]) room.obstacles.push({ x: s * ARCH[0], z: ARCH[1], r: 0.35 });
  room.addUse('shop', ...STALL, 2); room.obstacles.push({ x: STALL[0], z: STALL[1], r: 0.5 }, { x: STALL[0] - 0.1, z: STALL[1] - 1.7, hw: 1.5, hd: 0.8 });
  p.names.forEach((n, k) => { const at = mood ? MOOD[mood][k] : HOURS[hour]?.at[k] ?? FOLK[k]; if (at) room.addUse('npc', at[0], at[1], 1.6, { ref: 'lost:' + n }); });
  room.folk = routines(room, hour, mood);
  for (const [b, s] of Object.entries(SPOTS)) if (!p.build[b as Building]) room.addUse('site', s.sx, s.sz, 1.5, { ref: b });
  for (const z of ORDER) { room.addUse(ZONES[z].open(p) ? 'crypt' : 'closed', ...GATES[z], 2, { ref: z }); room.obstacles.push(...SHUT[z](ZONES[z].open(p))); }
  if (p.flags.ending) { room.addUse('npc', ...BROTHER, 2, { ref: 'brother' }); room.obstacles.push({ x: BROTHER[0], z: BROTHER[1], r: 0.5 }, { x: FEAST[0], z: FEAST[1], r: 0.75 }); }
}
