import type { Profile } from './profile';
import { LAST, type RunState, type ZoneId } from './run';

/** Bolsas dejadas en una sala: se marcan en el mapa y esperan hasta que alguien vuelva a por ellas. */
export interface Bag { zone: ZoneId; depth: number; coins: number; /** Expedición en la que se dejó. */ run: number; /** Quedó al caer, no por elección. */ fell?: boolean }
export const BAGS = 3;
/** Lo que se salva de la carga al caer. La primera vez, todo. */
export const FALLEN = 0.6;
/** Pega más y aprende más quien va cargado: índice 0 ligera, 1 media, 2 pesada. */
export const WEIGHT = { walk: [1, 0.88, 0.74], hit: [1, 1.03, 1.08], xp: [1, 1.04, 1.1], dodge: [1, 0.86, 0.68], /** Ruido por segundo andando, y por esquiva. */ step: [0, 0.055, 0.11], roll: [0, 0.07, 0.14], hush: 0.16, most: 2 };
/** Deja una bolsa. En la misma sala se junta con la que hubiera; si ya hay tres, se pierde la más pequeña. Devuelve la perdida. */
export function leave(p: Profile, b: Bag): Bag | undefined {
  if (b.coins <= 0) return; b.depth = Math.min(b.depth, LAST - 1); const same = p.bags.find(o => o.zone === b.zone && o.depth === b.depth); if (same) { same.coins += b.coins; same.run = b.run; if (!b.fell) delete same.fell; return; }
  p.bags.push(b); if (p.bags.length <= BAGS) return; const least = p.bags.reduce((a, o) => o.coins < a.coins ? o : a); p.bags = p.bags.filter(o => o !== least); return least;
}
export const bagAt = (p: Profile, s: RunState) => s.prologue || s.type === 'secret' || s.type === 'boss' ? undefined : p.bags.find(b => b.zone === (s.zone ?? 'crypt') && b.depth === s.depth);
/** Bolsas de esta misma expedición a las que aún se puede volver. */
export const behind = (p: Profile, s: RunState) => p.bags.filter(b => b.zone === (s.zone ?? 'crypt') && b.run === p.runs && b.depth < s.depth);
/** Desanda el camino hasta una bolsa: esa sala vuelve a tener pelea, y de ahí solo se sale hacia casa. */
export function goBack(s: RunState, b: Bag, won: boolean) { s.depth = b.depth; s.type = 'combat'; s.next = []; s.back = true; s.cut = true; s.secretDone = true; if (won) s.won = true; }
