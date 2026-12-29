import type { BoonId } from './data';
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
}
export const MAX_DANGER = 10;
/** Cada victoria en el peligro más alto abre el siguiente. Una partida anterior a la 0.4.0 empieza cerca de la dificultad que ya tenía. */
export const danger = (p: Profile) => p.flags.danger ?? Math.min(2, Math.ceil((p.flags.bossKills ?? 0) / 3));
export const raise = (p: Profile, s: RunState) => { const top = danger(p); p.flags.danger = Math.min(MAX_DANGER, (s.danger ?? top) >= top ? top + 1 : top); };
/** Lo que suma cada nivel: vida y daño del enemigo, y suerte en el botín. */
export const DANGER = { hp: 0.9, dmg: 0.44, luck: 0.015 };
export function startRun(p: Profile, seed: number, hp: number, level = danger(p)): RunState {
  const r = new Rng(seed);
  const s: RunState = { seed, depth: 0, type: 'combat', hp, coins: 0, iron: 0, items: [], boons: [], keys: 0, names: [], secretAt: 1 + r.int(3), secretDone: false, spared: false, kills: 0, next: [], home: structuredClone(p.gear), danger: level };
  s.next = doors(p, s); return s;
}
/** Primer minuto del juego: se aprende peleando, y no se puede perder. */
export function prologue(p: Profile, hp: number): RunState { return { ...startRun(p, 4242, hp), prologue: true, danger: 0, ult: 70, secretAt: 9, next: [] }; }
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
