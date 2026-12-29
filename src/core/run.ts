import type { BoonId, EnemyKind, Tx } from './data';
import type { Item, Profile } from './profile';
import { Rng } from './rng';

export type RoomType = 'combat' | 'elite' | 'treasure' | 'shrine' | 'merchant' | 'story' | 'secret' | 'boss' | 'village';
export const LAST = 5;
export type ZoneId = 'crypt' | 'mines';
export type BossKind = 'boss' | 'bell' | 'foreman';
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
}
export const MAX_DANGER = 10;
/** Cada victoria en el peligro más alto abre el siguiente. Una partida anterior a la 0.4.0 empieza cerca de la dificultad que ya tenía. */
const crypt = (p: Profile) => p.flags.danger ?? Math.min(2, Math.ceil((p.flags.bossKills ?? 0) / 3));
/** Cada zona lleva su propio peligro. Quien ya domina la Cripta no empieza las Minas desde el principio. */
export const danger = (p: Profile, z: ZoneId = 'crypt') => z === 'crypt' ? crypt(p) : p.flags.dangerMines ?? Math.max(0, crypt(p) - 2);
export const raise = (p: Profile, s: RunState) => { const z = s.zone ?? 'crypt', top = danger(p, z); p.flags[ZONES[z].flag] = Math.min(MAX_DANGER, (s.danger ?? top) >= top ? top + 1 : top); };
/** Lo que suma cada nivel: vida y daño del enemigo, y suerte en el botín. */
export const DANGER = { hp: 0.8, dmg: 0.5, luck: 0.015 };
/** `base` es lo que ya pesa la zona por estar más lejos: se suma al peligro para la vida y el daño, no para las reglas. */
export const ZONES: Record<ZoneId, { name: Tx; flag: string; base: number; luck: number; open: (p: Profile) => boolean }> = {
  crypt: { name: ['Cripta del Borde', 'Border Crypt'], flag: 'danger', base: 0, luck: 0, open: () => true },
  mines: { name: ['Minas Ahogadas', 'Drowned Mines'], flag: 'dangerMines', base: 1.7, luck: 0.03, open: p => !!p.flags.bossKills },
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
export function startRun(p: Profile, seed: number, hp: number, level?: number, zone: ZoneId = 'crypt'): RunState {
  level ??= danger(p, zone);
  const r = new Rng(seed);
  // Un enemigo nuevo por expedición, empiece la partida de cero o venga de antes.
  if (zone === 'mines') p.flags.deep = Math.min(DEEP.length, (p.flags.deep ?? 0) + 1);
  else if (p.runs > 1) p.flags.news = Math.min(NEWS.length, (p.flags.news ?? 0) + 1);
  const s: RunState = { seed, depth: 0, type: 'combat', hp, coins: 0, iron: 0, items: [], boons: [], keys: 0, names: [], secretAt: 1 + r.int(3), secretDone: false, spared: false, kills: 0, next: [], home: structuredClone(p.gear), danger: level, zone, foes: (zone === 'mines' ? p.flags.deep : p.flags.news) ?? 0, boss: zone === 'mines' ? 'foreman' : level > 0 && (p.flags.bossKills ?? 0) % 2 ? 'bell' : 'boss' };
  s.next = doors(p, s); return s;
}
/** Primer minuto del juego: se aprende peleando, y no se puede perder. */
export function prologue(p: Profile, hp: number): RunState { return { ...startRun(p, 4242, hp), prologue: true, danger: 0, foes: 0, ult: 70, secretAt: 9, next: [] }; }
/** Dos puertas por sala, siempre con un camino seguro y otro más arriesgado. */
export function doors(p: Profile, s: RunState): RoomType[] {
  const r = new Rng(s.seed + s.depth * 977 + 5);
  switch (s.depth + 1) {
    case 1: return ['combat', 'treasure'];
    case 2: return r.next() < 0.5 ? ['elite', 'combat'] : ['elite', 'treasure'];
    case 3: return (s.zone === 'mines' ? p.flags.metLope : p.flags.metFerran) ? ['shrine', 'merchant'] : ['story'];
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
