import type { EnemyKind, Tx } from './data';
import { sub, SEED_MAX } from './dungeon';
import type { Profile } from './profile';
import { ORDER, doors, startRun, type RunState, type ZoneId } from './run';

/** La Pesadilla: tras la historia, la mazmorra sigue bajando sin fondo. Mezcla zonas, cambia las reglas y rota de jefe cada semana. */
export type ModId = 'frail' | 'stout' | 'gloom' | 'deluge' | 'crowd' | 'tight';
export const MODS: Record<ModId, { icon: string; name: Tx; text: Tx }> = {
  frail: { icon: '🥀', name: ['Vidrio', 'Glass'], text: ['Tienen menos vida, pero pegan más fuerte.', 'They have less health but hit harder.'] },
  stout: { icon: '🪨', name: ['Correosos', 'Stout'], text: ['Aguantan más y pegan menos.', 'They endure more and hit softer.'] },
  gloom: { icon: '🔦', name: ['Noche cerrada', 'Pitch dark'], text: ['Casi todas las peleas son a oscuras.', 'Most fights are in the dark.'] },
  deluge: { icon: '🌊', name: ['Diluvio', 'Deluge'], text: ['Casi todas las peleas son con agua.', 'Most fights are flooded.'] },
  crowd: { icon: '👥', name: ['Gentío', 'Throng'], text: ['Un enemigo más por oleada.', 'One more enemy per wave.'] },
  tight: { icon: '👝', name: ['Bolsa estrecha', 'Tight bag'], text: ['Cargas un tercio menos.', 'You carry a third less.'] },
};
export const nightOpen = (p: Profile) => !!p.flags.kingKills;
/** Piso más hondo al que se puede empezar: el siguiente al vencido. */
export const nightTop = (p: Profile) => (p.records.deep ?? 0) + 1;
/** Peso del piso, sin techo: lo que en las zonas sale del peligro. */
export const nightWeight = (n: number) => 5 + 1.25 * n + 0.025 * n * n;
/** Lo que se gana de más por piso: experiencia y valor de las monedas al volver. */
export const nightGain = (n: number) => 1 + 0.12 * n;
/** Días y semanas en hora universal: los mismos para todo el mundo. La semana empieza en lunes. */
export const dayOf = (ms: number) => Math.floor(ms / 864e5);
export const weekOf = (day: number) => Math.floor((day + 3) / 7);
export const weekZone = (week: number): ZoneId => ORDER[(week * 2 + 1) % ORDER.length];
/** Dos reglas por piso, sin contradecirse. */
export function modsFor(seed: number, n: number): ModId[] { const r = sub(seed, 'pesadilla', n), all = Object.keys(MODS) as ModId[], a = all.splice(r.int(all.length), 1)[0], clash: Partial<Record<ModId, ModId>> = { frail: 'stout', stout: 'frail', gloom: 'deluge', deluge: 'gloom' }, left = all.filter(m => m !== clash[a]); return [a, left[r.int(left.length)]]; }
/** Quién se cuela desde otras zonas. */
export const STRANGERS: EnemyKind[] = ['minion', 'guard', 'stalker', 'mage', 'wolf', 'spitter', 'scarab', 'discus', 'statue', 'halberdier', 'drowned', 'archer'];
const settle = (s: RunState, n: number) => { s.night = n; s.danger = Math.min(10, 3 + n); s.mods = modsFor(s.seed, n); s.foes = 4; s.gen = 1; };
export function startNight(p: Profile, seed: number, hp: number, n: number, zone: ZoneId): RunState { const s = startRun(p, seed, hp, 3, zone); settle(s, n); s.next = doors(p, s); return s; }
/** Tras el jefe se puede seguir: otra zona, un piso más hondo, con lo que se lleve encima. */
export function deepen(p: Profile, s: RunState) {
  const n = (s.night ?? 0) + 1, zone = ORDER[(ORDER.indexOf(s.zone ?? 'crypt') + 1) % ORDER.length]; s.seed = sub(s.seed, 'hondo', n).int(SEED_MAX); s.zone = zone; s.depth = 0; s.type = 'combat'; s.secretAt = 1 + sub(s.seed, 'grieta').int(3); s.secretDone = false; s.cut = true;
  s.boss = zone === 'crypt' ? sub(s.seed, 'jefe').next() < 0.5 ? 'bell' : 'boss' : ({ forest: 'matron', mines: 'foreman', ruins: 'archivist', palace: 'king' } as const)[zone]; settle(s, n); s.next = doors(p, s);
}
