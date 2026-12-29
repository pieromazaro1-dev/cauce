import { BOONS, type BoonId, type EnemyKind, type Tx } from './data';
import type { Item, Profile } from './profile';
import { Rng } from './rng';

export type RoomType = 'combat' | 'elite' | 'treasure' | 'shrine' | 'merchant' | 'story' | 'secret' | 'boss' | 'village';
export const LAST = 5;
export type ZoneId = 'crypt' | 'mines' | 'palace';
export type BossKind = 'boss' | 'bell' | 'foreman' | 'king';
export interface RunState {
  seed: number; depth: number; type: RoomType; hp: number; coins: number; iron: number; items: Item[]; boons: BoonId[]; keys: number; names: string[];
  secretAt: number; secretDone: boolean; spared: boolean; kills: number; next: RoomType[];
  /** Equipo con el que se salió de casa: es lo que queda si se cae. */
  home?: Profile['gear']; prologue?: boolean;
  /** Carga de la definitiva (0–100) y si el Fénix ya se usó. */
  ult?: number; phoenix?: boolean;
  /** Nivel de peligro elegido al bajar. Falta en expediciones empezadas antes de la 0.4.0. */
  danger?: number;
  /** Cuántos tipos de enemigo nuevos pueden salir, y qué jefe espera. Faltan antes de la 0.5.0. */
  foes?: number; boss?: BossKind;
  /** Zona de la expedición y plata encontrada. Faltan antes de la 0.6.0: entonces es la Cripta. */
  zone?: ZoneId; silver?: number;
  /** Retales y esencia encontrados. Faltan antes de la 0.8.0. */
  cloth?: number; essence?: number;
}
export const MAX_DANGER = 10;
/** Cada victoria en el peligro más alto abre el siguiente. Una partida anterior a la 0.4.0 empieza cerca de la dificultad que ya tenía. */
const crypt = (p: Profile) => p.flags.danger ?? Math.min(2, Math.ceil((p.flags.bossKills ?? 0) / 3));
/** Cada zona lleva su propio peligro. Quien ya domina la Cripta no empieza las Minas desde el principio. */
export const danger = (p: Profile, z: ZoneId = 'crypt'): number => z === 'crypt' ? crypt(p) : z === 'mines' ? p.flags.dangerMines ?? Math.max(0, crypt(p) - 2) : p.flags.dangerPalace ?? Math.max(0, danger(p, 'mines') - 2);
export const raise = (p: Profile, s: RunState) => { const z = s.zone ?? 'crypt', top = danger(p, z); p.flags[ZONES[z].flag] = Math.min(MAX_DANGER, (s.danger ?? top) >= top ? top + 1 : top); };
/** Lo que suma cada nivel: vida y daño del enemigo, y suerte en el botín. */
/** Desde el 6 el peligro ya trae reglas nuevas: vida y daño suben más despacio para que siga siendo jugable. */
export const steep = (d: number) => d <= 5 ? d : 5 + (d - 5) * 0.35;
export const DANGER = { hp: 0.9, dmg: 0.55, luck: 0.015 };
/** `base` es lo que ya pesa la zona por estar más lejos: se suma al peligro para la vida y el daño, no para las reglas. */
export const ZONES: Record<ZoneId, { name: Tx; flag: string; base: number; luck: number; open: (p: Profile) => boolean }> = {
  crypt: { name: ['Cripta del Borde', 'Border Crypt'], flag: 'danger', base: 0, luck: 0, open: () => true },
  mines: { name: ['Minas Ahogadas', 'Drowned Mines'], flag: 'dangerMines', base: 2.1, luck: 0.03, open: p => !!p.flags.bossKills },
  palace: { name: ['Palacio del Rey', 'The King\'s Palace'], flag: 'dangerPalace', base: 3.7, luck: 0.05, open: p => !!p.flags.mineKills },
};
/** Reglas que se suman al alcanzar cada nivel: el peligro cambia cómo se juega, no solo los números. */
export const RULES: { at: number; name: Tx; text: Tx }[] = [
  { at: 2, name: ['Sin descanso', 'No rest'], text: ['La siguiente oleada llega antes.', 'The next wave comes sooner.'] },
  { at: 4, name: ['Multitud', 'Crowd'], text: ['Un enemigo más por oleada.', 'One more enemy per wave.'] },
  { at: 6, name: ['Suelo maldito', 'Cursed ground'], text: ['Los caídos estallan. Apártate.', 'The fallen burst. Step away.'] },
  { at: 8, name: ['Doble élite', 'Double elite'], text: ['Una élite en cada combate; dos en su sala.', 'An elite in every fight; two in their room.'] },
];
/** Orden en que se presentan los enemigos nuevos: uno por expedición. El Mímico sale desde la segunda novedad. */
export const NEWS: EnemyKind[] = ['archer', 'ringer', 'digger', 'colossus'];
/** Los de las Minas, en el orden en que se presentan. */
export const DEEP: EnemyKind[] = ['miner', 'drowned', 'snuffer'];
/** Los del Palacio. */
export const COURT: EnemyKind[] = ['halberdier', 'herald', 'thief'];
export const NEWCOMERS: Record<ZoneId, EnemyKind[]> = { crypt: NEWS, mines: DEEP, palace: COURT };
/** En qué casilla de la partida se cuenta cuántos se han presentado. */
const MET: Record<ZoneId, string> = { crypt: 'news', mines: 'deep', palace: 'court' };
export function startRun(p: Profile, seed: number, hp: number, level?: number, zone: ZoneId = 'crypt'): RunState {
  level ??= danger(p, zone);
  const r = new Rng(seed);
  // Un enemigo nuevo por expedición, empiece la partida de cero o venga de antes.
  if (zone !== 'crypt' || p.runs > 1) p.flags[MET[zone]] = Math.min(NEWCOMERS[zone].length, (p.flags[MET[zone]] ?? 0) + 1);
  const gift = Object.values(p.gear).some(i => i.base === 'ownname') ? [(Object.keys(BOONS) as BoonId[])[new Rng(seed + 9).int(Object.keys(BOONS).length)]] : [];
  const s: RunState = { seed, depth: 0, type: 'combat', hp, coins: 0, iron: 0, items: [], boons: gift, keys: 0, names: [], secretAt: 1 + r.int(3), secretDone: false, spared: false, kills: 0, next: [], home: structuredClone(p.gear), danger: level, zone, foes: p.flags[MET[zone]] ?? 0, boss: zone === 'palace' ? 'king' : zone === 'mines' ? 'foreman' : level > 0 && (p.flags.bossKills ?? 0) % 2 ? 'bell' : 'boss' };
  s.next = doors(p, s); return s;
}
/** Una página secreta por zona, tras los muros agrietados. Las tres abren el segundo final. */
export const PAGES: Record<ZoneId, string> = { crypt: 'pageCrypt', mines: 'pageMines', palace: 'pagePalace' };
export const pages = (p: Profile) => Object.values(PAGES).filter(f => p.flags[f]).length;
/** Primer minuto del juego: se aprende peleando, y no se puede perder. */
export function prologue(p: Profile, hp: number): RunState { return { ...startRun(p, 4242, hp), prologue: true, danger: 0, foes: 0, ult: 70, secretAt: 9, next: [] }; }
/** Dos puertas por sala, siempre con un camino seguro y otro más arriesgado. */
export function doors(p: Profile, s: RunState): RoomType[] {
  const r = new Rng(s.seed + s.depth * 977 + 5);
  switch (s.depth + 1) {
    case 1: return ['combat', 'treasure'];
    case 2: return r.next() < 0.5 ? ['elite', 'combat'] : ['elite', 'treasure'];
    case 3: return p.flags[s.zone === 'palace' ? 'metClerk' : s.zone === 'mines' ? 'metLope' : 'metFerran'] ? ['shrine', 'merchant'] : ['story'];
    case 4: return ['elite', r.next() < 0.5 ? 'shrine' : 'merchant'];
    case LAST: return ['boss'];
    default: return [];
  }
}
export function advance(p: Profile, s: RunState, to: RoomType) {
  if (to === 'secret') { s.secretDone = true; s.type = 'secret'; return; }
  s.depth++; s.type = to; s.next = doors(p, s);
}
export const roomSeed = (s: RunState) => s.seed + s.depth * 7919 + (s.type === 'secret' ? 31 : 0);
