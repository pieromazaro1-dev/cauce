import type { BoonId, EnemyKind, Tx } from './data';
import type { Item, Profile } from './profile';
import { Rng } from './rng';

export type RoomType = 'combat' | 'elite' | 'treasure' | 'shrine' | 'merchant' | 'story' | 'secret' | 'boss' | 'village';
export const LAST = 5;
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
  foes?: number; boss?: 'boss' | 'bell';
}
export const MAX_DANGER = 10;
/** Cada victoria en el peligro más alto abre el siguiente. Una partida anterior a la 0.4.0 empieza cerca de la dificultad que ya tenía. */
export const danger = (p: Profile) => p.flags.danger ?? Math.min(2, Math.ceil((p.flags.bossKills ?? 0) / 3));
export const raise = (p: Profile, s: RunState) => { const top = danger(p); p.flags.danger = Math.min(MAX_DANGER, (s.danger ?? top) >= top ? top + 1 : top); };
/** Lo que suma cada nivel: vida y daño del enemigo, y suerte en el botín. */
export const DANGER = { hp: 0.8, dmg: 0.5, luck: 0.015 };
/** Reglas que se suman al alcanzar cada nivel: el peligro cambia cómo se juega, no solo los números. */
export const RULES: { at: number; name: Tx; text: Tx }[] = [
  { at: 2, name: ['Sin descanso', 'No rest'], text: ['La siguiente oleada llega antes.', 'The next wave comes sooner.'] },
  { at: 4, name: ['Multitud', 'Crowd'], text: ['Un enemigo más por oleada.', 'One more enemy per wave.'] },
  { at: 6, name: ['Suelo maldito', 'Cursed ground'], text: ['Los caídos estallan. Apártate.', 'The fallen burst. Step away.'] },
  { at: 8, name: ['Doble élite', 'Double elite'], text: ['Una élite en cada combate; dos en su sala.', 'An elite in every fight; two in their room.'] },
];
/** Orden en que se presentan los enemigos nuevos: uno por expedición. El Mímico sale desde la segunda novedad. */
export const NEWS: EnemyKind[] = ['archer', 'ringer', 'digger', 'colossus'];
export function startRun(p: Profile, seed: number, hp: number, level = danger(p)): RunState {
  const r = new Rng(seed);
  // Un enemigo nuevo por expedición, empiece la partida de cero o venga de antes.
  if (p.runs > 1) p.flags.news = Math.min(NEWS.length, (p.flags.news ?? 0) + 1);
  const s: RunState = { seed, depth: 0, type: 'combat', hp, coins: 0, iron: 0, items: [], boons: [], keys: 0, names: [], secretAt: 1 + r.int(3), secretDone: false, spared: false, kills: 0, next: [], home: structuredClone(p.gear), danger: level, foes: p.flags.news ?? 0, boss: level > 0 && (p.flags.bossKills ?? 0) % 2 ? 'bell' : 'boss' };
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
    case 3: return p.flags.metFerran ? ['shrine', 'merchant'] : ['story'];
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
